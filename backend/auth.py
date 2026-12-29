"""SQLite-backed authentication for the Multi-Sensor E-Nose API."""
import os, re, sqlite3, hashlib, hmac, secrets, time
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(prefix="/auth", tags=["authentication"])
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "harshjuzhare2006@gmail.com").strip().lower()
DB_PATH = Path(os.getenv("AUTH_DB_PATH", Path(__file__).with_name("users.db")))
TOKEN_SECRET = os.getenv("AUTH_SECRET_KEY")
if not TOKEN_SECRET:
    # Set AUTH_SECRET_KEY to a long random value in production.
    TOKEN_SECRET = "development-only-change-this-secret"

def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("""CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at INTEGER NOT NULL
    )""")
    return conn

def hash_password(password: str, salt: Optional[bytes] = None) -> str:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310000)
    return salt.hex() + "$" + digest.hex()

def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, digest_hex = stored.split("$", 1)
        candidate = hash_password(password, bytes.fromhex(salt_hex)).split("$", 1)[1]
        return hmac.compare_digest(candidate, digest_hex)
    except (ValueError, TypeError):
        return False

def issue_token(user_id: int, role: str) -> str:
    expires = int(time.time()) + 12 * 60 * 60
    payload = f"{user_id}:{role}:{expires}"
    signature = hmac.new(TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return payload + ":" + signature

def current_user(authorization: Optional[str]):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        user_id, role, expires, signature = authorization[7:].split(":", 3)
        payload = f"{user_id}:{role}:{expires}"
        expected = hmac.new(TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected) or int(expires) < int(time.time()):
            raise ValueError("invalid token")
        conn = db()
        user = conn.execute("SELECT id,name,email,role FROM users WHERE id=?", (int(user_id),)).fetchone()
        if user and user["email"].lower() == ADMIN_EMAIL and user["role"] != "admin":
            conn.execute("UPDATE users SET role='admin' WHERE id=?", (int(user_id),))
            conn.commit()
            user = conn.execute("SELECT id,name,email,role FROM users WHERE id=?", (int(user_id),)).fetchone()
        conn.close()
        if not user or user["role"] != role:
            raise ValueError("user unavailable")
        return dict(user)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid or expired session")

def password_errors(password: str) -> list[str]:
    errors = []
    if len(password) < 8:
        errors.append("Password must be at least 8 characters long")
    if len(password) > 128:
        errors.append("Password must not exceed 128 characters")
    if not re.search(r"[A-Z]", password):
        errors.append("Password must contain at least one uppercase letter")
    if not re.search(r"[a-z]", password):
        errors.append("Password must contain at least one lowercase letter")
    if not re.search(r"\d", password):
        errors.append("Password must contain at least one number")
    if not re.search(r"[^A-Za-z0-9\s]", password):
        errors.append("Password must contain at least one special character")
    if re.search(r"\s", password):
        errors.append("Password must not contain spaces")
    return errors

class RegisterInput(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class LoginInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

@router.post("/register")
def register(data: RegisterInput):
    errors = password_errors(data.password)
    if errors:
        raise HTTPException(status_code=422, detail=errors)
    email = str(data.email).strip().lower()
    conn = db()
    count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    # The configured owner email is always admin; retain first-account bootstrap for existing setups.
    role = "admin" if email == ADMIN_EMAIL or count == 0 else "user"
    try:
        cur = conn.execute(
            "INSERT INTO users(name,email,password_hash,role,created_at) VALUES(?,?,?,?,?)",
            (data.name.strip(), email, hash_password(data.password), role, int(time.time()))
        )
        conn.commit()
        user_id = cur.lastrowid
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    conn.close()
    user = {"id": user_id, "name": data.name.strip(), "email": email, "role": role}
    return {"access_token": issue_token(user_id, role), "token_type": "bearer", "user": user}

@router.post("/login")
def login(data: LoginInput):
    conn = db()
    row = conn.execute("SELECT * FROM users WHERE email=?", (str(data.email).strip().lower(),)).fetchone()
    conn.close()
    if not row or not verify_password(data.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    if row["email"].lower() == ADMIN_EMAIL and row["role"] != "admin":
        conn = db()
        conn.execute("UPDATE users SET role='admin' WHERE id=?", (row["id"],))
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE id=?", (row["id"],)).fetchone()
        conn.close()
    user = {"id": row["id"], "name": row["name"], "email": row["email"], "role": row["role"]}
    return {"access_token": issue_token(row["id"], row["role"]), "token_type": "bearer", "user": user}

@router.get("/me")
def me(authorization: Optional[str] = Header(default=None)):
    return {"user": current_user(authorization)}

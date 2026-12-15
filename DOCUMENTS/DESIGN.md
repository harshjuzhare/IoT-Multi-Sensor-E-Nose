# Multi-sensor E-nose — Design System

## 1. Design Objective

The Multi-sensor E-nose application should have a **modern, clean, scientific, and engineering-focused visual identity**.

The interface should communicate:

* AI / Machine Learning
* Electronic nose and sensor technology
* Fruit identification
* Fruit freshness analysis
* Sensor data visualization
* Scientific reliability
* Hardware + software integration

The UI should avoid excessive decoration. Visual elements must primarily support **data interpretation, system status, navigation, and decision-making**.

---

# 2. Design Language

### Overall Style

* Modern
* Minimal
* Professional
* Technical
* Data-centric
* Scientific
* Clean
* Accessible
* Responsive

### Visual Direction

The visual language should combine:

**AI + IoT + Laboratory + Data Analytics**

The application should feel like a professional engineering/AI monitoring platform rather than a generic dashboard.

---

# 3. Color System

## 3.1 Primary Color

### Primary — Deep Blue

```text
Primary:        #2563EB
Primary Hover:  #1D4ED8
Primary Active: #1E40AF
Primary Light:  #DBEAFE
```

Primary blue represents:

* Technology
* AI
* Trust
* Intelligence
* Engineering

Use primary blue for:

* Primary buttons
* Active navigation
* Important actions
* Links
* Selected states
* Main interactive elements
* Important highlights

Do not use primary blue for large background areas.

---

## 3.2 Secondary Color

### Secondary — Teal

```text
Secondary:        #0F766E
Secondary Hover:  #115E59
Secondary Light:  #CCFBF1
```

Teal represents:

* Sensors
* Electronics
* Freshness
* Biological data
* IoT
* Real-time monitoring

Use it for:

* Sensor-related elements
* Secondary actions
* Supporting charts
* Sensor status
* IoT indicators

---

# 4. Semantic Colors

## Success

```text
Success:       #16A34A
Success Light: #DCFCE7
Success Dark:  #166534
```

Use for:

* Fresh fruit
* Successful prediction
* Connected sensors
* Completed operations
* Healthy system status

---

## Warning

```text
Warning:       #D97706
Warning Light: #FEF3C7
Warning Dark:  #92400E
```

Use for:

* Moderate freshness
* Sensor warnings
* Processing states
* Uncertain predictions
* Attention-required states

---

## Error

```text
Error:       #DC2626
Error Light: #FEE2E2
Error Dark:  #991B1B
```

Use for:

* Failed operations
* Disconnected sensors
* Invalid input
* Model errors
* Critical system states

Red must not be used as a decorative accent.

---

## Information

```text
Info:       #0284C7
Info Light: #E0F2FE
Info Dark:  #075985
```

Use for:

* Informational messages
* Sensor information
* Help states
* Neutral notifications

---

# 5. Neutral Color Palette

```text
Background:       #F8FAFC
Surface:          #FFFFFF
Surface Secondary:#F1F5F9

Border:           #E2E8F0
Border Strong:    #CBD5E1

Text Primary:     #0F172A
Text Secondary:   #475569
Text Muted:       #64748B
Text Disabled:    #94A3B8
```

### Dark Mode

If dark mode is implemented:

```text
Dark Background:        #0F172A
Dark Surface:           #1E293B
Dark Surface Secondary: #334155

Dark Border:            #475569

Dark Text Primary:      #F8FAFC
Dark Text Secondary:    #CBD5E1
Dark Text Muted:        #94A3B8
```

Dark mode should preserve the same semantic colors while adjusting contrast.

---

# 6. Color Usage Rules

Follow the **60 / 30 / 10 principle**.

```text
60% — Neutral backgrounds and surfaces
30% — Secondary/supporting colors
10% — Primary/accent colors
```

Do not create highly saturated interfaces.

The dashboard should primarily use:

* White
* Slate
* Light gray
* Blue
* Teal

Semantic colors should appear only when communicating a specific state.

---

# 7. Typography

## Primary Font

Use:

```text
Inter
```

Fallback:

```text
Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
```

Inter should be used throughout the application.

---

# 8. Typography Scale

## Display

```text
Font Size: 32px
Weight: 700
Line Height: 1.2
```

Use for:

* Main dashboard title
* Major page headings

---

## H1

```text
Font Size: 28px
Weight: 700
Line Height: 1.25
```

---

## H2

```text
Font Size: 24px
Weight: 650
Line Height: 1.3
```

---

## H3

```text
Font Size: 20px
Weight: 600
Line Height: 1.35
```

---

## H4

```text
Font Size: 18px
Weight: 600
Line Height: 1.4
```

---

## Body

```text
Font Size: 16px
Weight: 400
Line Height: 1.5
```

---

## Small Text

```text
Font Size: 14px
Weight: 400
Line Height: 1.45
```

---

## Caption

```text
Font Size: 12px
Weight: 400
Line Height: 1.4
```

---

## Metric / KPI Numbers

Large numerical values should use:

```text
Font Size: 28–36px
Weight: 700
Line Height: 1.1
```

Examples:

```text
96.4%
24.8°C
1.42 ppm
Fresh
```

Numbers should have strong visual hierarchy.

---

# 9. Font Weight Rules

```text
400 — Regular
500 — Medium
600 — Semibold
700 — Bold
```

Avoid excessive use of `800` or `900`.

Bold text should primarily communicate hierarchy or important values.

---

# 10. Layout System

Use an **8px spacing system**.

```text
4px  — Micro spacing
8px  — Small spacing
16px — Default spacing
24px — Section spacing
32px — Large spacing
40px — Major section spacing
48px — Page-level spacing
64px — Large separation
```

All components should preferably use multiples of 4 or 8.

---

# 11. Page Structure

The application should generally follow:

```text
┌───────────────────────────────────────────────┐
│ Header / Top Navigation                       │
├──────────────┬────────────────────────────────┤
│              │                                │
│ Sidebar      │ Main Content                   │
│              │                                │
│ Navigation   │ Page Header                    │
│              │                                │
│              │ Content / Cards / Charts       │
│              │                                │
└──────────────┴────────────────────────────────┘
```

The main content area should have sufficient whitespace.

Avoid placing too many cards or charts in a single row.

---

# 12. Navigation

## Sidebar

The sidebar should contain:

* Project logo
* Dashboard
* Fruit Identification
* Freshness Detection
* Sensor Monitoring
* Dataset
* Model / AI
* Reports
* Settings

### Sidebar States

```text
Default
Hover
Active
Disabled
```

Active navigation should use:

* Primary blue
* Light blue background
* Semibold text
* Clear icon

Do not use heavy borders for every navigation item.

---

# 13. Header

The top header should contain relevant contextual information such as:

* Current page
* System status
* Sensor connection status
* Notifications
* User/profile controls

The header should remain visually lightweight.

---

# 14. Cards

Cards are a primary UI component.

### Card Structure

```text
┌───────────────────────────────┐
│ Title                 Action  │
│                               │
│ Main content                  │
│                               │
│ Supporting information        │
└───────────────────────────────┘
```

### Card Style

```text
Background: #FFFFFF
Border: 1px solid #E2E8F0
Radius: 12px
Padding: 20–24px
```

Use subtle shadows only where necessary.

Preferred shadow:

```text
0 2px 8px rgba(15, 23, 42, 0.06)
```

Avoid strong floating-card effects.

---

# 15. KPI Cards

KPI cards should display:

```text
Label
Large Value
Unit
Trend / Status
Optional Icon
```

Example:

```text
Sensor Accuracy

96.4%

+2.3% from previous test
```

KPI cards should make the most important information immediately visible.

---

# 16. Buttons

## Primary Button

```text
Background: #2563EB
Text: #FFFFFF
Radius: 8px
Height: 40–44px
Padding: 12–16px
Font Weight: 600
```

Use for the primary action.

---

## Secondary Button

```text
Background: #FFFFFF
Border: #CBD5E1
Text: #0F172A
```

Use for supporting actions.

---

## Destructive Button

Use semantic error colors only for destructive actions.

Examples:

* Delete
* Remove
* Reset

Never use red for normal actions.

---

# 17. Button States

Every interactive button must support:

```text
Default
Hover
Active
Focus
Disabled
Loading
```

Loading buttons should display a spinner or progress indicator and prevent duplicate submissions.

---

# 18. Inputs

Inputs should have:

```text
Height: 40–44px
Radius: 8px
Border: #CBD5E1
Background: #FFFFFF
```

States:

```text
Default
Focus
Filled
Error
Disabled
```

Focus state should use a visible blue focus ring.

---

# 19. Select / Dropdown

Dropdowns should visually match text inputs.

Use clear labels.

Avoid relying only on placeholder text to explain what an input means.

---

# 20. Badges

Badges should communicate compact status information.

Examples:

```text
Fresh
Moderate
Spoiled
Connected
Disconnected
Processing
Completed
Failed
```

Badge colors must follow semantic color rules.

Example:

```text
Fresh       → Success
Moderate    → Warning
Spoiled     → Error
Connected   → Success
Processing  → Info
Failed      → Error
```

---

# 21. Alerts

Alerts should contain:

```text
Icon
Title
Message
Optional Action
```

Types:

```text
Success
Information
Warning
Error
```

Alerts should not be visually overwhelming.

---

# 22. Loading States

Use skeleton loaders for content-heavy components.

Examples:

* Dashboard cards
* Charts
* Prediction results
* Tables
* Sensor readings

Avoid displaying blank screens during loading.

---

# 23. Empty States

Every data-dependent component should have an empty state.

Example:

```text
No sensor readings available

Connect the sensor device to begin collecting data.
```

Empty states should provide a clear next action whenever possible.

---

# 24. Error States

Errors must be:

* Understandable
* Actionable
* Non-technical for normal users
* Detailed enough for developers/logs

Example:

```text
Unable to load sensor data

The sensor service did not respond.
Please check the device connection and try again.
```

Do not expose stack traces or internal implementation details in the normal UI.

---

# 25. Data Visualization

Charts are a major part of the Multi-sensor E-nose interface.

Charts should prioritize:

1. Readability
2. Accurate representation
3. Clear units
4. Useful comparisons
5. Minimal visual noise

---

# 26. Sensor Charts

Sensor readings may include:

* Gas concentration
* Temperature
* Humidity
* Sensor resistance
* Sensor voltage
* Time-series measurements

Charts should include:

```text
Chart title
Axis labels
Units
Legend when necessary
Tooltip
Time range
```

Do not remove meaningful axes or units just for visual simplicity.

---

# 27. Chart Colors

Use the application palette consistently.

Recommended hierarchy:

```text
Primary Blue → Main measurement
Teal         → Secondary sensor
Green        → Positive/freshness indicator
Orange       → Warning
Red          → Critical/spoiled/error
Gray         → Reference/baseline
```

Different sensors should have visually distinguishable series.

Avoid using too many colors simultaneously.

---

# 28. Prediction Visualization

AI predictions should communicate:

```text
Predicted Class
Confidence
Supporting Sensor Information
Optional Probability Distribution
```

Example:

```text
Prediction

Banana

Confidence
96.4%

Freshness
Fresh
```

Confidence values should not be presented as absolute certainty.

---

# 29. Fruit Identification UI

The fruit identification interface should prioritize the image.

Recommended structure:

```text
┌───────────────────────────────────┐
│ Upload / Camera Image             │
│                                   │
│          Fruit Image              │
│                                   │
├───────────────────────────────────┤
│ Prediction                        │
│ Banana                            │
│ Confidence: 96.4%                 │
└───────────────────────────────────┘
```

The image should remain visually dominant.

---

# 30. Freshness Analysis UI

Freshness analysis should combine:

```text
Fruit Image
+
Sensor Data
+
AI Prediction
+
Confidence
+
Freshness Status
```

The final result should be easy to understand.

Example hierarchy:

```text
Freshness Status
        ↓
     FRESH
        ↓
   Confidence
        ↓
 Sensor Evidence
```

---

# 31. Sensor Status Visualization

Each sensor should have a clear status indicator.

Example:

```text
● Connected
● Disconnected
● Calibrating
● Reading
● Error
```

Use both:

* Color
* Text/icon

Never communicate critical status using color alone.

---

# 32. Icons

Use a single consistent icon library throughout the application.

Icons should:

* Have consistent stroke weight
* Use consistent sizing
* Align with text
* Communicate meaning clearly

Recommended sizes:

```text
16px — Inline
20px — Standard UI
24px — Navigation
32px — Feature / KPI
```

Avoid mixing multiple icon styles.

---

# 33. Images

Fruit images should:

* Maintain original aspect ratio
* Use rounded corners where appropriate
* Have consistent container dimensions
* Avoid unnecessary filters
* Maintain sufficient resolution

Do not stretch images.

Use `object-fit: cover` for fixed visual cards and `contain` when the entire object must remain visible.

---

# 34. Border Radius

Recommended radius system:

```text
4px  — Small controls
8px  — Buttons / inputs
12px — Cards
16px — Large containers
20px+ — Feature sections only
```

Do not use excessive rounded corners across every element.

---

# 35. Shadows

Use shadows sparingly.

Recommended levels:

### Small

```text
0 1px 3px rgba(15, 23, 42, 0.06)
```

### Medium

```text
0 4px 12px rgba(15, 23, 42, 0.08)
```

### Large

Only for overlays/modals.

The interface should primarily rely on spacing and borders rather than heavy shadows.

---

# 36. Tables

Tables should be used for:

* Sensor readings
* Dataset information
* Prediction history
* Model metrics
* Experiment records

Table design:

```text
Header:
Light neutral background

Rows:
White background

Borders:
Subtle horizontal borders
```

Rows may have hover states.

Important status values should use badges instead of excessive colors.

---

# 37. Modal / Dialog

Modals should be used for:

* Confirmation
* Configuration
* Detailed information
* Important warnings

Structure:

```text
Title
Description
Content
Actions
```

Primary action should appear on the right.

Destructive actions should be visually distinct.

---

# 38. Tooltips

Use tooltips for:

* Icon-only controls
* Technical terminology
* Sensor abbreviations
* Chart explanations

Do not use tooltips for essential information that users must always see.

---

# 39. Responsive Design

The application must work across:

```text
Desktop
Laptop
Tablet
Mobile
```

### Desktop

Use:

* Sidebar
* Multi-column dashboard
* Full charts

### Tablet

Use:

* Collapsible sidebar
* Reduced columns
* Responsive cards

### Mobile

Use:

* Single-column layout
* Collapsible navigation
* Horizontally scrollable tables where necessary
* Simplified charts
* Full-width controls

Never allow important content to overflow horizontally.

---

# 40. Accessibility

The UI should follow accessibility best practices.

Requirements:

* Sufficient color contrast
* Visible keyboard focus
* Semantic HTML
* Accessible labels
* Alt text for meaningful images
* Keyboard-accessible controls
* Do not rely only on color
* Clear error messages
* Readable font sizes

Interactive elements should have sufficiently large click/touch targets.

---

# 41. Motion and Animation

Animations should be subtle and functional.

Use animation for:

* Loading
* Page transitions
* Chart updates
* Status changes
* Modal transitions
* Hover feedback

Avoid:

* Excessive bouncing
* Continuous decorative animation
* Distracting effects
* Long transition durations

Recommended transition:

```text
150–250ms
```

---

# 42. Dashboard Visual Hierarchy

The dashboard should follow this hierarchy:

```text
1. System Status
2. Key KPIs
3. Current Prediction
4. Sensor Measurements
5. Charts / Trends
6. Recent Activity
7. Detailed Data
```

The most important information should be visible without excessive scrolling.

---

# 43. AI / Model UI

Model-related information should be technical but understandable.

Display:

* Model name
* Model version
* Accuracy
* Precision
* Recall
* F1-score
* Dataset information
* Training status
* Prediction confidence

Avoid presenting metrics without context.

---

# 44. Visual Consistency Rules

All pages must maintain:

* Same typography
* Same spacing system
* Same button styles
* Same border radius
* Same icon system
* Same semantic colors
* Same card treatment
* Same interaction states

A component should not be redesigned independently on each page.

---

# 45. Design Tokens

Core design tokens should be centralized.

Example:

```text
colors.primary
colors.secondary
colors.success
colors.warning
colors.error
colors.info

typography.fontFamily
typography.fontSize
typography.fontWeight

spacing.xs
spacing.sm
spacing.md
spacing.lg
spacing.xl

radius.sm
radius.md
radius.lg

shadow.sm
shadow.md
shadow.lg
```

Components should consume design tokens rather than hard-coded values wherever possible.

---

# 46. Visual Do's

* Use whitespace effectively.
* Maintain strong hierarchy.
* Use blue as the main technology/AI accent.
* Use teal for sensor-related information.
* Use semantic colors consistently.
* Keep charts readable.
* Keep data visible and understandable.
* Use consistent component patterns.
* Prefer simple layouts over decorative layouts.
* Make important system states immediately visible.

---

# 47. Visual Don'ts

Do not:

* Use too many colors.
* Use gradients everywhere.
* Use excessive shadows.
* Use excessive glassmorphism.
* Use decorative animations unnecessarily.
* Use multiple font families.
* Use inconsistent icon styles.
* Make every component highly rounded.
* Use red for normal actions.
* Hide important information behind unnecessary interactions.
* Present sensor/model data without units or context.
* Rely only on color to communicate status.

---

# 48. Overall Visual Identity

The final application should visually communicate:

```text
                 MULTI-SENSOR E-NOSE
                         │
        ┌────────────────┼────────────────┐
        │                │                │
       AI              Sensors          Biology
        │                │                │
        └────────────────┼────────────────┘
                         │
                  Data Intelligence
                         │
                 Fruit Analysis
```

The resulting interface should feel like a **professional AI + IoT + scientific analysis platform**, combining clean dashboard design with clear visualization of sensor and machine-learning data.

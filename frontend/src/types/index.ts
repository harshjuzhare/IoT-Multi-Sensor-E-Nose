export type FruitType = 
  | 'Apples'
  | 'Bananas'
  | 'Mangoes'
  | 'Avocados'
  | 'Berries'
  | 'Citrus'
  | 'Grapes'
  | 'Peaches';

export type RipenessStage = 
  | 'Unripe'
  | 'Early Ripe'
  | 'Optimal'
  | 'Overripe'
  | 'Spoiled';

export type BatchStatus = 
  | 'Arrived'
  | 'Storage'
  | 'Inspection'
  | 'Dispatched'
  | 'Quarantined';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface Batch {
  id: string;
  batchNumber: string;
  fruitType: FruitType;
  variety: string;
  origin: string;
  harvestDate: string;
  receivedDate: string;
  quantityKg: number;
  storageBin: string;
  chamberId: string;
  currentGrade: 'Grade A' | 'Grade B' | 'Grade C' | 'Rejected';
  brixScore: number; // sugar content °Bx
  firmness: number; // lbs/cm² or N
  predictedShelfLifeDays: number;
  status: BatchStatus;
  ripenessStage: RipenessStage;
  qualityScore: number; // 0 - 100
  notes?: string;
}

export interface Chamber {
  id: string;
  name: string;
  zone: string;
  mode: 'Normal Cold' | 'Controlled Atmosphere' | 'Ripening Chamber';
  targetTemp: number; // °C
  currentTemp: number; // °C
  targetHumidity: number; // %
  currentHumidity: number; // %
  ethylenePpm: number;
  targetEthyleneMax: number;
  co2Ppm: number;
  o2Percentage: number;
  status: 'Normal' | 'Warning' | 'Alert';
  activeBatchesCount: number;
  totalCapacityKg: number;
  currentLoadKg: number;
  airFlowCfm: number;
  scrubberActive: boolean;
}

export interface SensorNode {
  id: string;
  code: string;
  name: string;
  chamberId: string;
  chamberName: string;
  binLocation: string;
  batteryPct: number;
  signalDbm: number;
  lastPing: string;
  status: 'online' | 'offline' | 'warning' | 'calibrating';
  firmware: string;
  tempC: number;
  humidityPct: number;
  ethylenePpm: number;
  co2Ppm: number;
}

export interface QualityAlert {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  chamberId?: string;
  chamberName?: string;
  batchId?: string;
  batchNumber?: string;
  acknowledged: boolean;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface FruitSpec {
  id: string;
  name: string;
  category: FruitType;
  varietyList: string[];
  optimalTempMin: number;
  optimalTempMax: number;
  optimalHumidityMin: number;
  optimalHumidityMax: number;
  ethyleneSensitivity: 'Very High' | 'High' | 'Medium' | 'Low';
  targetBrix: number;
  targetFirmness: number;
  standardShelfLifeDays: number;
  description: string;
  icon: string;
}

export interface TelemetryPoint {
  timestamp: string;
  timeLabel: string;
  temp: number;
  humidity: number;
  ethylene: number;
  co2: number;
}

export interface RipenessAnalysisResult {
  scanId: string;
  timestamp: string;
  fruitType: FruitType;
  variety: string;
  ripenessScore: number; // 0 - 100
  stage: RipenessStage;
  brixSugar: number;
  firmnessLbs: number;
  chlorophyllIndex: number; // 0 - 1
  anthocyaninLevel: number; // 0 - 1
  predictedShelfLifeDays: number;
  ethyleneEmissionRate: string;
  qualityGrade: 'Grade A' | 'Grade B' | 'Grade C' | 'Rejected';
  confidence: number;
  spectralFeatures: {
    absorbance680nm: number; // Chlorophyll peak
    absorbance540nm: number; // Anthocyanin peak
    waterIndex970nm: number;
  };
  recommendations: string[];
}

export interface FacilitySettings {
  facilityName: string;
  facilityCode: string;
  managerName: string;
  contactEmail: string;
  timezone: string;
  tempUnit: 'celsius' | 'fahrenheit';
  sugarUnit: 'brix' | 'sg';
  telemetryIntervalSeconds: number;
  aiModelVersion: string;
  enableCriticalSms: boolean;
  enableDailyDigest: boolean;
  autoEthylenePurge: boolean;
  ethyleneAlarmThreshold: number;
  tempAlarmDelta: number;
}

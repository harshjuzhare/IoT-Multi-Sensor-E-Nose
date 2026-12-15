import {
  Batch,
  Chamber,
  SensorNode,
  QualityAlert,
  FruitSpec,
  TelemetryPoint,
  RipenessAnalysisResult,
  FacilitySettings,
  FruitType,
  RipenessStage
} from '../types';

import {
  INITIAL_BATCHES,
  INITIAL_CHAMBERS,
  INITIAL_SENSORS,
  INITIAL_ALERTS,
  FRUIT_SPECS,
  MOCK_TELEMETRY_SERIES,
  INITIAL_FACILITY_SETTINGS
} from '../data/mockData';


// ============================================================
// REAL AI BACKEND CONFIGURATION
// ============================================================

const AI_BACKEND_URL = 'http://127.0.0.1:8000';


// ============================================================
// REAL BANANA AI PREDICTION RESPONSE
// ============================================================

export interface BananaPredictionResult {
  success: boolean;
  filename: string;

  prediction: 'ARTIFICIAL' | 'NATURAL' | 'UNRIPED';

  confidence: number;
  confidence_percent: number;

  probabilities: {
    ARTIFICIAL: number;
    NATURAL: number;
    UNRIPED: number;
  };
}


// ============================================================
// LOCAL STORAGE HELPERS
// ============================================================

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(`fruitsense_${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}


function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(
      `fruitsense_${key}`,
      JSON.stringify(data)
    );
  } catch {
    // Ignore localStorage errors
  }
}


// ============================================================
// API SERVICE
// ============================================================

class ApiService {

  private batches: Batch[] =
    loadFromStorage('batches', INITIAL_BATCHES);

  private chambers: Chamber[] =
    loadFromStorage('chambers', INITIAL_CHAMBERS);

  private sensors: SensorNode[] =
    loadFromStorage('sensors', INITIAL_SENSORS);

  private alerts: QualityAlert[] =
    loadFromStorage('alerts', INITIAL_ALERTS);

  private fruitSpecs: FruitSpec[] =
    loadFromStorage('specs', FRUIT_SPECS);

  private settings: FacilitySettings =
    loadFromStorage(
      'settings',
      INITIAL_FACILITY_SETTINGS
    );


  // ==========================================================
  // DEMO DELAY
  // ==========================================================

  private async delay(ms: number = 180): Promise<void> {
    return new Promise((resolve) =>
      setTimeout(resolve, ms)
    );
  }


  // ==========================================================
  // REAL BANANA IMAGE AI PREDICTION
  // ==========================================================

  async predictBananaImage(
    file: File
  ): Promise<BananaPredictionResult> {

    const formData = new FormData();

    formData.append('file', file);


    try {

      const response = await fetch(
        `${AI_BACKEND_URL}/predict`,
        {
          method: 'POST',
          body: formData
        }
      );


      if (!response.ok) {

        let message =
          `Prediction failed with status ${response.status}`;

        try {

          const errorData = await response.json();

          if (errorData?.detail) {
            message = errorData.detail;
          }

        } catch {
          // Keep default error message
        }

        throw new Error(message);
      }


      const result =
        await response.json();


      return result as BananaPredictionResult;

    } catch (error) {

      console.error(
        'Banana AI prediction error:',
        error
      );

      if (error instanceof Error) {

        if (
          error.message.includes('Failed to fetch')
        ) {

          throw new Error(
            'Unable to connect to AI backend. ' +
            'Make sure FastAPI is running on http://127.0.0.1:8000'
          );
        }

        throw error;
      }


      throw new Error(
        'Unable to connect to the AI backend.'
      );
    }
  }


  // ==========================================================
  // OVERVIEW STATS
  // ==========================================================

  async getOverviewStats() {

    await this.delay();

    const totalBatches =
      this.batches.length;

    const totalVolumeKg =
      this.batches.reduce(
        (sum, b) => sum + b.quantityKg,
        0
      );

    const activeAlerts =
      this.alerts.filter(
        (a) => !a.resolved
      );

    const criticalAlerts =
      activeAlerts.filter(
        (a) => a.severity === 'critical'
      );


    const avgQuality =
      Math.round(
        this.batches.reduce(
          (sum, b) => sum + b.qualityScore,
          0
        ) / (totalBatches || 1)
      );


    const stageCounts:
      Record<RipenessStage, number> = {

      Unripe: 0,

      'Early Ripe': 0,

      Optimal: 0,

      Overripe: 0,

      Spoiled: 0
    };


    this.batches.forEach((b) => {

      stageCounts[b.ripenessStage] =
        (stageCounts[b.ripenessStage] || 0) + 1;

    });


    const chambersNormal =
      this.chambers.filter(
        (c) => c.status === 'Normal'
      ).length;


    return {

      totalBatches,

      totalVolumeTonnes:
        (totalVolumeKg / 1000).toFixed(1),

      avgQualityScore:
        avgQuality,

      activeAlertsCount:
        activeAlerts.length,

      criticalAlertsCount:
        criticalAlerts.length,

      chambersNormal,

      totalChambers:
        this.chambers.length,

      stageCounts,

      sensorCount:
        this.sensors.length,

      onlineSensors:
        this.sensors.filter(
          (s) => s.status === 'online'
        ).length
    };
  }


  // ==========================================================
  // BATCHES
  // ==========================================================

  async getBatches(
    filters?: {
      fruitType?: string;
      status?: string;
      search?: string;
    }
  ): Promise<Batch[]> {

    await this.delay();

    let result = [...this.batches];


    if (
      filters?.fruitType &&
      filters.fruitType !== 'All'
    ) {

      result =
        result.filter(
          (b) =>
            b.fruitType === filters.fruitType
        );
    }


    if (
      filters?.status &&
      filters.status !== 'All'
    ) {

      result =
        result.filter(
          (b) =>
            b.status === filters.status
        );
    }


    if (filters?.search) {

      const q =
        filters.search.toLowerCase();

      result =
        result.filter(
          (b) =>
            b.batchNumber
              .toLowerCase()
              .includes(q) ||

            b.variety
              .toLowerCase()
              .includes(q) ||

            b.origin
              .toLowerCase()
              .includes(q) ||

            b.storageBin
              .toLowerCase()
              .includes(q)
        );
    }


    return result;
  }


  async getBatchById(
    id: string
  ): Promise<Batch | null> {

    await this.delay();

    return (
      this.batches.find(
        (b) => b.id === id
      ) || null
    );
  }


  async createBatch(
    newBatch: Omit<Batch, 'id'>
  ): Promise<Batch> {

    await this.delay();

    const created: Batch = {

      ...newBatch,

      id: `batch-${Date.now()}`
    };


    this.batches = [
      created,
      ...this.batches
    ];


    saveToStorage(
      'batches',
      this.batches
    );


    return created;
  }


  async updateBatch(
    id: string,
    updates: Partial<Batch>
  ): Promise<Batch> {

    await this.delay();

    const index =
      this.batches.findIndex(
        (b) => b.id === id
      );


    if (index === -1) {
      throw new Error(
        'Batch not found'
      );
    }


    this.batches[index] = {

      ...this.batches[index],

      ...updates
    };


    saveToStorage(
      'batches',
      this.batches
    );


    return this.batches[index];
  }


  async deleteBatch(
    id: string
  ): Promise<boolean> {

    await this.delay();

    this.batches =
      this.batches.filter(
        (b) => b.id !== id
      );


    saveToStorage(
      'batches',
      this.batches
    );


    return true;
  }


  // ==========================================================
  // CHAMBERS
  // ==========================================================

  async getChambers(): Promise<Chamber[]> {

    await this.delay();

    return [...this.chambers];
  }


  async getChamberById(
    id: string
  ): Promise<Chamber | null> {

    await this.delay();

    return (
      this.chambers.find(
        (c) => c.id === id
      ) || null
    );
  }


  async updateChamberSettings(
    id: string,
    updates: Partial<Chamber>
  ): Promise<Chamber> {

    await this.delay();

    const index =
      this.chambers.findIndex(
        (c) => c.id === id
      );


    if (index === -1) {
      throw new Error(
        'Chamber not found'
      );
    }


    this.chambers[index] = {

      ...this.chambers[index],

      ...updates
    };


    saveToStorage(
      'chambers',
      this.chambers
    );


    return this.chambers[index];
  }


  async toggleScrubber(
    id: string
  ): Promise<Chamber> {

    await this.delay();

    const chamber =
      this.chambers.find(
        (c) => c.id === id
      );


    if (!chamber) {
      throw new Error(
        'Chamber not found'
      );
    }


    chamber.scrubberActive =
      !chamber.scrubberActive;


    if (chamber.scrubberActive) {

      chamber.ethylenePpm =
        Math.max(
          0.04,
          Number(
            (
              chamber.ethylenePpm * 0.75
            ).toFixed(2)
          )
        );
    }


    saveToStorage(
      'chambers',
      this.chambers
    );


    return chamber;
  }


  // ==========================================================
  // SENSORS
  // ==========================================================

  async getSensors(): Promise<SensorNode[]> {

    await this.delay();

    return [...this.sensors];
  }


  async pingSensor(
    id: string
  ): Promise<{
    success: boolean;
    latencyMs: number;
  }> {

    await this.delay(250);

    const sensor =
      this.sensors.find(
        (s) => s.id === id
      );


    if (!sensor) {
      throw new Error(
        'Sensor not found'
      );
    }


    sensor.lastPing =
      'Just now';


    if (
      sensor.status === 'offline'
    ) {

      sensor.status =
        'online';

      sensor.signalDbm =
        -72;
    }


    saveToStorage(
      'sensors',
      this.sensors
    );


    return {

      success: true,

      latencyMs:
        Math.floor(
          Math.random() * 45
        ) + 12
    };
  }


  async calibrateSensor(
    id: string
  ): Promise<SensorNode> {

    await this.delay(400);

    const sensor =
      this.sensors.find(
        (s) => s.id === id
      );


    if (!sensor) {
      throw new Error(
        'Sensor not found'
      );
    }


    sensor.status =
      'online';


    sensor.lastPing =
      'Just now (Calibrated)';


    saveToStorage(
      'sensors',
      this.sensors
    );


    return sensor;
  }


  // ==========================================================
  // ALERTS
  // ==========================================================

  async getAlerts(): Promise<QualityAlert[]> {

    await this.delay();

    return [...this.alerts];
  }


  async acknowledgeAlert(
    id: string
  ): Promise<QualityAlert> {

    await this.delay();

    const alert =
      this.alerts.find(
        (a) => a.id === id
      );


    if (!alert) {
      throw new Error(
        'Alert not found'
      );
    }


    alert.acknowledged =
      true;


    saveToStorage(
      'alerts',
      this.alerts
    );


    return alert;
  }


  async resolveAlert(
    id: string,
    notes?: string
  ): Promise<QualityAlert> {

    await this.delay();

    const alert =
      this.alerts.find(
        (a) => a.id === id
      );


    if (!alert) {
      throw new Error(
        'Alert not found'
      );
    }


    alert.acknowledged =
      true;


    alert.resolved =
      true;


    alert.resolvedAt =
      'Just now';


    alert.resolvedBy =
      this.settings.managerName ||
      'Facility Operator';


    if (notes) {

      alert.message +=
        ` [Resolution note: ${notes}]`;
    }


    saveToStorage(
      'alerts',
      this.alerts
    );


    return alert;
  }


  // ==========================================================
  // TELEMETRY
  // ==========================================================

  async getTelemetry(
    chamberId?: string,
    range:
      | '1h'
      | '6h'
      | '24h'
      | '7d' = '24h'
  ): Promise<TelemetryPoint[]> {

    await this.delay();

    const chamber =
      this.chambers.find(
        (c) => c.id === chamberId
      ) ||
      this.chambers[0];


    const baseTemp =
      chamber.currentTemp;

    const baseHumidity =
      chamber.currentHumidity;

    const baseEthylene =
      chamber.ethylenePpm;

    const baseCo2 =
      chamber.co2Ppm;


    return MOCK_TELEMETRY_SERIES.map(
      (pt, idx) => {

        const variance =
          Math.sin(idx * 0.8) * 0.3;


        return {

          ...pt,

          temp:
            Number(
              (
                baseTemp +
                variance
              ).toFixed(1)
            ),

          humidity:
            Number(
              Math.min(
                99,
                Math.max(
                  70,
                  baseHumidity +
                    variance * 2
                )
              ).toFixed(1)
            ),

          ethylene:
            Number(
              Math.max(
                0.01,
                baseEthylene +
                  variance * 0.1
              ).toFixed(2)
            ),

          co2:
            Math.round(
              baseCo2 +
                variance * 50
            )
        };
      }
    );
  }


  // ==========================================================
  // FRUIT SPECS CATALOG
  // ==========================================================

  async getFruitCatalog(): Promise<FruitSpec[]> {

    await this.delay();

    return [...this.fruitSpecs];
  }


  async updateFruitSpec(
    id: string,
    updates: Partial<FruitSpec>
  ): Promise<FruitSpec> {

    await this.delay();

    const index =
      this.fruitSpecs.findIndex(
        (f) => f.id === id
      );


    if (index === -1) {
      throw new Error(
        'Fruit spec not found'
      );
    }


    this.fruitSpecs[index] = {

      ...this.fruitSpecs[index],

      ...updates
    };


    saveToStorage(
      'specs',
      this.fruitSpecs
    );


    return this.fruitSpecs[index];
  }


  // ==========================================================
  // RIPENESS AI SCAN SIMULATOR
  // ==========================================================
  // Kept for compatibility with other existing pages.
  // The new RipenessAssessmentPage uses
  // predictBananaImage() for the real ML model.
  // ==========================================================

  async runRipenessScan(
    sample: {
      fruitType: FruitType;
      variety: string;
      rfidTag?: string;
      samplePhoto?: string;
    }
  ): Promise<RipenessAnalysisResult> {

    await this.delay(650);


    const spec =
      this.fruitSpecs.find(
        (s) =>
          s.category === sample.fruitType
      ) ||
      this.fruitSpecs[0];


    const stageOptions:
      RipenessStage[] = [

      'Optimal',

      'Early Ripe',

      'Optimal',

      'Overripe'
    ];


    const chosenStage =
      stageOptions[
        Math.floor(
          Math.random() *
            stageOptions.length
        )
      ];


    let brix =
      spec.targetBrix;


    let firmness =
      spec.targetFirmness;


    let shelfLifeDays =
      spec.standardShelfLifeDays > 30
        ? 21
        : 6;


    let qualityGrade:
      'Grade A' |
      'Grade B' |
      'Grade C' =
      'Grade A';


    if (
      chosenStage ===
      'Early Ripe'
    ) {

      brix =
        Number(
          (
            spec.targetBrix *
            0.88
          ).toFixed(1)
        );


      firmness =
        Number(
          (
            spec.targetFirmness *
            1.25
          ).toFixed(1)
        );


      shelfLifeDays =
        Math.round(
          shelfLifeDays * 1.5
        );
    }


    else if (
      chosenStage ===
      'Overripe'
    ) {

      brix =
        Number(
          (
            spec.targetBrix *
            1.15
          ).toFixed(1)
        );


      firmness =
        Number(
          (
            spec.targetFirmness *
            0.55
          ).toFixed(1)
        );


      shelfLifeDays =
        Math.max(
          1,
          Math.round(
            shelfLifeDays * 0.3
          )
        );


      qualityGrade =
        'Grade B';
    }


    const result:
      RipenessAnalysisResult = {

      scanId:
        `SCAN-${Math.floor(
          100000 +
          Math.random() *
          900000
        )}`,

      timestamp:
        new Date().toLocaleTimeString(
          [],
          {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }
        ),

      fruitType:
        sample.fruitType,

      variety:
        sample.variety,

      ripenessScore:
        chosenStage === 'Optimal'
          ? 88
          : chosenStage ===
              'Early Ripe'
          ? 64
          : 96,

      stage:
        chosenStage,

      brixSugar:
        brix,

      firmnessLbs:
        firmness,

      chlorophyllIndex:
        chosenStage ===
        'Early Ripe'
          ? 0.68
          : chosenStage ===
              'Optimal'
          ? 0.34
          : 0.12,

      anthocyaninLevel:
        0.78,

      predictedShelfLifeDays:
        shelfLifeDays,

      ethyleneEmissionRate:
        chosenStage ===
        'Overripe'
          ? '3.8 μL/kg·h (Climacteric Surge)'
          : '0.45 μL/kg·h (Stable Basal)',

      qualityGrade,

      confidence:
        96.8,

      spectralFeatures: {

        absorbance680nm:
          0.42,

        absorbance540nm:
          0.61,

        waterIndex970nm:
          0.89
      },

      recommendations: [

        `Optimal storage temperature: ${spec.optimalTempMin}°C - ${spec.optimalTempMax}°C`,

        `Maintain relative humidity between ${spec.optimalHumidityMin}% - ${spec.optimalHumidityMax}%`,

        chosenStage ===
        'Overripe'

          ? 'Priority dispatch: Recommend release to retail channel within 24-48 hours.'

          : 'Suitable for intermediate controlled atmosphere holding.'
      ]
    };


    return result;
  }


  // ==========================================================
  // SHELF-LIFE FORECASTS
  // ==========================================================

  async getShelfLifeForecasts() {

    await this.delay();


    return this.batches.map(
      (batch) => {

        const chamber =
          this.chambers.find(
            (c) =>
              c.id ===
              batch.chamberId
          );


        const isTempHigh =
          chamber
            ? chamber.currentTemp >
              chamber.targetTemp + 1
            : false;


        const isEthyleneHigh =
          chamber
            ? chamber.ethylenePpm >
              chamber.targetEthyleneMax
            : false;


        let riskLevel:
          'Low' |
          'Moderate' |
          'High' =
          'Low';


        if (
          isTempHigh ||
          isEthyleneHigh ||
          batch.predictedShelfLifeDays <= 3
        ) {

          riskLevel =
            'High';

        }

        else if (
          batch.predictedShelfLifeDays <= 7
        ) {

          riskLevel =
            'Moderate';
        }


        return {

          batchId:
            batch.id,

          batchNumber:
            batch.batchNumber,

          fruitType:
            batch.fruitType,

          variety:
            batch.variety,

          chamberName:
            chamber?.name ||
            'Unassigned',

          currentDaysLeft:
            batch.predictedShelfLifeDays,

          riskLevel,

          dailyDegradationRate:
            isEthyleneHigh
              ? 1.8
              : 1.0,

          suggestedAction:
            batch.predictedShelfLifeDays <= 3

              ? 'Urgent Dispatch / Repack'

              : isEthyleneHigh

              ? 'Activate Ethylene Scrubber'

              : 'Hold in Controlled Cold'
        };
      }
    );
  }


  // ==========================================================
  // ANALYTICS SUMMARY
  // ==========================================================

  async getAnalyticsSummary() {

    await this.delay();


    return {

      monthlySpoilageRate:
        2.1,

      previousYearSpoilageRate:
        4.8,

      spoilageReductionPct:
        56.2,

      estimatedSavingsYtdUsd:
        148500,

      totalVolumeProcessedTonnes:
        1420,

      qualityDistribution: [

        {
          grade:
            'Grade A (Premium)',
          percentage:
            76
        },

        {
          grade:
            'Grade B (Standard)',
          percentage:
            18
        },

        {
          grade:
            'Grade C (Processing)',
          percentage:
            4
        },

        {
          grade:
            'Loss / Reject',
          percentage:
            2
        }
      ],

      monthlyTrends: [

        {
          month: 'Apr',
          lossTonnes: 14.2,
          savedTonnes: 28.5
        },

        {
          month: 'May',
          lossTonnes: 12.1,
          savedTonnes: 31.0
        },

        {
          month: 'Jun',
          lossTonnes: 9.8,
          savedTonnes: 34.2
        },

        {
          month: 'Jul',
          lossTonnes: 8.5,
          savedTonnes: 39.0
        },

        {
          month: 'Aug',
          lossTonnes: 6.2,
          savedTonnes: 43.1
        },

        {
          month: 'Sep',
          lossTonnes: 5.4,
          savedTonnes: 46.8
        }
      ]
    };
  }


  // ==========================================================
  // SETTINGS
  // ==========================================================

  async getSettings():
    Promise<FacilitySettings> {

    await this.delay();

    return {
      ...this.settings
    };
  }


  async updateSettings(
    updates: Partial<FacilitySettings>
  ): Promise<FacilitySettings> {

    await this.delay();

    this.settings = {

      ...this.settings,

      ...updates
    };


    saveToStorage(
      'settings',
      this.settings
    );


    return {
      ...this.settings
    };
  }


  // ==========================================================
  // RESET DEMO DATA
  // ==========================================================

  async resetDemoData(): Promise<void> {

    await this.delay();


    this.batches =
      [...INITIAL_BATCHES];

    this.chambers =
      [...INITIAL_CHAMBERS];

    this.sensors =
      [...INITIAL_SENSORS];

    this.alerts =
      [...INITIAL_ALERTS];

    this.fruitSpecs =
      [...FRUIT_SPECS];

    this.settings =
      {
        ...INITIAL_FACILITY_SETTINGS
      };


    saveToStorage(
      'batches',
      this.batches
    );

    saveToStorage(
      'chambers',
      this.chambers
    );

    saveToStorage(
      'sensors',
      this.sensors
    );

    saveToStorage(
      'alerts',
      this.alerts
    );

    saveToStorage(
      'specs',
      this.fruitSpecs
    );

    saveToStorage(
      'settings',
      this.settings
    );
  }
}


// ============================================================
// EXPORT API INSTANCE
// ============================================================

export const api =
  new ApiService();
export interface Gauge {
  gaugeId: string;
  metalId: string;
  imperialThickness: number; //TODO type match + consider removing it if patch endpoint is added
  metricThickness: number; //TODO type match + consider removing it if patch endpoint is added
  gaugeNumber: string;
  cost: number; //TODO type match
  weight: number; //TODO type match
}

import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
export interface MeasurementReportRequest {
    estimateId: string;
    drawings: { [key: string]: string };
    layers: { [key: string]: string };
    measurementSystem: MeasurementSystem;
}
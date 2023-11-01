export interface MeasurementReportRequest {
    estimateId: string;
    drawings: { [key: string]: DrawingInfo };
    layers: { [key: string]: string };
}

export interface DrawingInfo {
    name: string;
    unitOfMeasure: string;
}
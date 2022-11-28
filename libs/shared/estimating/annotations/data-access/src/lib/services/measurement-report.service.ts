import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { MeasurementReportRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConfig } from '../config/annotations.config';

@Injectable({
  providedIn: 'root',
})
export class MeasurementReportService {
  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private httpClient: HttpClient
  ) {}

  getMeasurementReportData(measurementReportRequestObject: MeasurementReportRequest) {
    return this.httpClient.post(`${this.annotationsConfig.measurementReportURI}/measurementreport/xlsxexport`, measurementReportRequestObject, {
      responseType: 'blob',
    });
  }
}

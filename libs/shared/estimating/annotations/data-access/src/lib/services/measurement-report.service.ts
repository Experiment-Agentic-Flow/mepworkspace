import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { AnnotationsConfig } from '../config/annotations.config';

@Injectable({
  providedIn: 'root',
})
export class MeasurementReportService {
  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private httpClient: HttpClient
  ) {}

  getMeasurementReportData(estimateId: string) {
    const body = {
      estimateId: estimateId,
    };

    return this.httpClient.post(`${this.annotationsConfig.measurementReportURI}/measurementreport/xlsxexport`, body, {
      responseType: 'blob',
    });
  }
}

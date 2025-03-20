import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { MeasurementReportRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { MEASUREMENT_REPORT_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';

@Injectable({
  providedIn: 'root',
})
export class MeasurementReportService {
  constructor(
    @Inject(MEASUREMENT_REPORT_BASE_URI) private measurementReportURI,
    private httpClient: HttpClient
  ) {}

  getMeasurementReportData(reportRequest: MeasurementReportRequest) {
    return this.httpClient.post(`${this.measurementReportURI}/measurementreport/xlsxexport`, reportRequest, {
      responseType: 'blob',
    });
  }
}

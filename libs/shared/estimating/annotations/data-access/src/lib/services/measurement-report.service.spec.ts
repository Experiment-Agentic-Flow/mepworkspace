import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AnnotationsConfig } from '../config/annotations.config';
import { MeasurementReportService } from './measurement-report.service';
import { MeasurementReportRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { MEASUREMENT_REPORT_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';

describe('MeasurementReportService', () => {
  const config: AnnotationsConfig = <any>{
    drawingCompareSettings: {
      drawingCompareManualURI: '',
      drawingCompareAutoURI: '',
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MeasurementReportService, { provide: MEASUREMENT_REPORT_BASE_URI, useFactory: () => 'http://measurement.report.service/measurementreport' }],
    })
  );

  it('should be created', () => {
    const service: MeasurementReportService = TestBed.inject(MeasurementReportService);
    expect(service).toBeTruthy();
  });

  describe('getMeasurementReportData', () => {
    it('should call the measurement report service to get the measurement report', () => {
      const uri = 'http://measurement.report.service/measurementreport';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: MeasurementReportService = TestBed.inject(MeasurementReportService);

      const measurementReportRequestObject: MeasurementReportRequest = {
        estimateId: '1234',
        drawings: { ["drawingId1"]: { name: "Drawing1", unitOfMeasure: "Feet" }, ["drawingId2"]: { name: "Drawing2", unitOfMeasure: "Metric" } },
        layers: { ["layerId1"]:"Layer1", ["layerId2"]:"Layer2"}
      };

      subject.getMeasurementReportData(measurementReportRequestObject).subscribe();

      const req = httpTestingController.expectOne(uri + '/measurementreport/xlsxexport');
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(measurementReportRequestObject);
    });
  });
});

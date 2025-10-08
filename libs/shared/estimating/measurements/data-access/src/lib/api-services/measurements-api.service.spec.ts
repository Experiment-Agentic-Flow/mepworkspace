import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { MeasurementsFacade } from '../+state/measurements.facade';
import { MeasurementsApiService } from './measurements-api.service';
import { MeasurementService } from '../services/measurement.service';

describe('MeasurementsApiService', () => {
  let measurementsFacade: MeasurementsFacade;
  let measurementService: MeasurementService;

  beforeEach(() => {
    measurementsFacade = MockService(MeasurementsFacade, {
      setIsSummaryOpen: () => {},
      downloadSummary: () => {},
      findInSummary: () => {},
    });
    spyOnAllFunctions(measurementsFacade);

    measurementService = MockService(MeasurementService);
    spyOnAllFunctions(measurementService);

    TestBed.configureTestingModule({
      providers: [
        { provide: MeasurementsFacade, useValue: measurementsFacade },
        { provide: MeasurementService, useValue: measurementService }
      ],
    });
  });

  it('should set isSummaryOpen', () => {
    TestBed.inject(MeasurementsApiService).setIsSummaryOpen(true);
    expect(measurementsFacade.setIsSummaryOpen).toHaveBeenCalledWith(true);
  });

  it('should downloadSummary', () => {
    TestBed.inject(MeasurementsApiService).downloadSummary();
    expect(measurementsFacade.downloadSummary).toHaveBeenCalled();
  });

  it('should find in summary', () => {
    TestBed.inject(MeasurementsApiService).findInSummary('id');
    expect(measurementsFacade.findInSummary).toHaveBeenCalledWith('id');
  });

  it('getMeasurementsByEstimateId should call measurementService', () => {
    TestBed.inject(MeasurementsApiService).getMeasurementsByEstimateId('estimateId');
    expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('estimateId');
  });
});

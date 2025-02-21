import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { MeasurementsFacade } from '../+state/measurements.facade';
import { MeasurementsApiService } from './measurements-api.service';

describe('MeasurementsApiService', () => {
  let measurementsFacade: MeasurementsFacade;

  beforeEach(() => {
    measurementsFacade = MockService(MeasurementsFacade, {
      setIsSummaryOpen: () => {},
      downloadSummary: () => {},
      findInSummary: () => {},
    });
    spyOnAllFunctions(measurementsFacade);

    TestBed.configureTestingModule({
      providers: [{ provide: MeasurementsFacade, useValue: measurementsFacade }],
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
});

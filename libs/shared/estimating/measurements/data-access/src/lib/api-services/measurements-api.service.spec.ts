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
});

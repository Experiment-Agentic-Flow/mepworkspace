import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedStylesFeatureStateService } from './shared-styles-feature-state.service';

describe('SharedStylesFeatureStateService', () => {

  const estimatesFacadeStub = MockService(EstimatesFacade, {
    selectedEstimate$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedStylesFeatureStateService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    });
  });

  describe('creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const subject = TestBed.inject(SharedStylesFeatureStateService);
      expect(subject).toBeTruthy();
    });
  });

  describe('selectedEstimate$', () => {
    it('should provide the selected estimate', () => {
      const estimate: MEPEstimateDto = { id: 'MOCK_ESTIMATE_ID' } as MEPEstimateDto;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimate$ = of(estimate);

      let result;
      const subject = TestBed.inject(SharedStylesFeatureStateService);
      subject.selectedEstimate$.subscribe((estimate) => (result = estimate));

      expect(result).toEqual(estimate);
    });
  });

});

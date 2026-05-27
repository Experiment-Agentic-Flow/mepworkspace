import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { SharedStylesFeatureStateService } from './shared-styles-feature-state.service';

describe('SharedStylesFeatureStateService', () => {

  let estimatesFacadeStub: Partial<EstimatesFacade>;

  beforeEach(() => {
    estimatesFacadeStub = { selectedEstimate$: EMPTY };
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
    it('should delegate to the facade selectedEstimate$ when the facade emits an estimate', () => {
      const estimate: MEPEstimateDto = { id: 'MOCK_ESTIMATE_ID' } as MEPEstimateDto;
      estimatesFacadeStub.selectedEstimate$ = of(estimate);

      let result: MEPEstimateDto | undefined;
      const subject = TestBed.inject(SharedStylesFeatureStateService);
      subject.selectedEstimate$.subscribe((emitted) => (result = emitted));

      expect(result).toEqual(estimate);
      expect(result?.id).toBe('MOCK_ESTIMATE_ID');
    });

    it('should emit nothing when the facade selectedEstimate$ is empty', () => {
      estimatesFacadeStub.selectedEstimate$ = EMPTY;

      let emitted = false;
      const subject = TestBed.inject(SharedStylesFeatureStateService);
      subject.selectedEstimate$.subscribe(() => (emitted = true));

      expect(emitted).toBeFalse();
    });
  });

});

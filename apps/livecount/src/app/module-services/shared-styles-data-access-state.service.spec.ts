import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedStylesDataAccessStateService } from './shared-styles-data-access-state.service';

describe('SharedStylesDataAccessStateService', () => {
  const estimatesFacadeStub = MockService(EstimatesFacade, {
    selectedEstimateId$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedStylesDataAccessStateService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedStylesDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  it('estimateId$ should provide the selected estimate id', () => {
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
    estimatesFacadeStub.selectedEstimateId$ = of('MOCK_ESTIMATE_ID');

    let result;
    const subject = TestBed.inject(SharedStylesDataAccessStateService);
    subject.estimateId$.subscribe((estimateId) => (result = estimateId));

    expect(result).toEqual('MOCK_ESTIMATE_ID');
  });
});

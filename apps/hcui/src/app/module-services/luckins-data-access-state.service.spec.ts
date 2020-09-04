import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { EstimatesFacade, Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { LuckinsDataAccessStateService } from './luckins-data-access-state.service';

describe('LuckinsDataAccessStateService', () => {
  const estimatesFacadeStub = <any>{
    selectedEstimates$: EMPTY
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LuckinsDataAccessStateService, { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub }]
    });
  });

  it('should emit a selected estimate', () => {
    const estimatesFacade: EstimatesFacade = TestBed.get(EstimatesFacade);

    estimatesFacade.selectedEstimates$ = of(<Estimate>{ id: '1', contentLanguage: 'fr-CH' });

    const subject = TestBed.get(LuckinsDataAccessStateService) as LuckinsDataAccessStateService;

    const emit = [];
    subject.selectedEstimate$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<Estimate>{ id: '1', contentLanguage: 'fr-CH' });
  });
});

import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { LuckinsStateService } from './luckins-state.service';
import { of } from 'rxjs';

describe('LuckinsStateService', () => {
  const summaryFacadeStub = <any>{
    get pricedItems$() {
      return of();
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LuckinsStateService,
        { provide: EstimatesFacade, useValue: {} },
        {
          provide: SummaryFacade,
          useFactory: () => summaryFacadeStub,
        },
      ],
    });
  });

  it('should emit a LuckinsItemPriceUpdate list with distinct objects from summaryFacade.pricedItems$ and Luckins catalog', () => {
    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);

    spyOnProperty(summaryFacade, 'pricedItems$').and.returnValue(
      of([
        <any>{ fittingId: '1234', price: 12, size: '2', catalog: 'Luckins' },
        <any>{ fittingId: '4321', price: 13, size: '3', catalog: 'Luckins' },
        <any>{ fittingId: '1234', price: 12, size: '2', catalog: 'Luckins' },
        <any>{ fittingId: '12345', price: 10, size: '2', catalog: 'BuildingsData' },
        <any>{ fittingId: '1245', price: 2, size: '2', catalog: 'Custom' },
      ])
    );

    const subject = TestBed.inject(LuckinsStateService);

    const emit = [];
    subject.summaryLuckinsPricedItems$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual([<any>{ tsiItemCode: '1234', price: 12 }, <any>{ tsiItemCode: '4321', price: 13 }]);
  });
});

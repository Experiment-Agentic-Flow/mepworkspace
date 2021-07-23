import { TestBed, waitForAsync } from '@angular/core/testing';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { FilteringService } from './filtering.service';

describe('Filtering Service', () => {
  beforeEach(
    waitForAsync(() => {
      const stateService = MockService(StateService, {
        selectedEstimateId$: of(''),
      });

      const summaryFacade = MockService(SummaryFacade, {
        areMissingLaborItemsFiltered$: of(),
        areMissingPriceItemsFiltered$: of(),
        arePricingUpdateItemsFiltered$: of(),
        priceUpdateEstimateLineItems$: of([]),
      });

      TestBed.configureTestingModule({
        imports: [],
        declarations: [],
        providers: [
          { provide: StateService, useFactory: () => stateService },
          { provide: SummaryFacade, useFactory: () => summaryFacade },
        ],
      });
    })
  );

  it('should create', () => {
    const fixture = TestBed.inject(FilteringService);
    expect(fixture).toBeTruthy();
  });

  describe('Filters$', () => {
    it('should generate a filter for items associated with the currently selected estimate', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('selected-estimate-id');

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);

      const fixture = TestBed.inject(FilteringService);

      let filterResult;
      fixture.filter$.subscribe((filter) => (filterResult = filter));

      expect(filterResult).toEqual([['estimateId', '=', 'selected-estimate-id']]);
    });

    it('should generate a filter for items missing a net price', () => {
      const stateService = TestBed.inject(StateService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      stateService.selectedEstimateId$ = of('selected-estimate-id');
      summaryFacade.areMissingPriceItemsFiltered$ = of(true);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);

      const fixture = TestBed.inject(FilteringService);

      let filterResult;
      fixture.filter$.subscribe((filter) => {
        filterResult = filter;
      });

      expect(filterResult).toEqual([['estimateId', '=', 'selected-estimate-id'], 'and', ['netPrice', '=', 0]]);
    });

    it('should generate a filter for items with missing labor values', () => {
      const stateService = TestBed.inject(StateService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      stateService.selectedEstimateId$ = of('selected-estimate-id');
      summaryFacade.areMissingLaborItemsFiltered$ = of(true);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);

      const fixture = TestBed.inject(FilteringService);

      let filterResult;
      fixture.filter$.subscribe((filter) => (filterResult = filter));

      expect(filterResult).toEqual([['estimateId', '=', 'selected-estimate-id'], 'and', ['labor', '=', 0]]);
    });

    it('should generate a filter for items with a price update', () => {
      const stateService = TestBed.inject(StateService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      stateService.selectedEstimateId$ = of('selected-estimate-id');
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of(<any>[{ itemId: 'item-1' }, { itemId: 'item-2' }]);

      const fixture = TestBed.inject(FilteringService);

      let filterResult;
      fixture.filter$.subscribe((filter) => (filterResult = filter));

      expect(filterResult).toEqual([
        ['estimateId', '=', 'selected-estimate-id'],
        'and',
        [['itemId', '=', 'item-1'], 'or', ['itemId', '=', 'item-2']],
      ]);
    });

    it('should reset the filter when the selected estimate changes to be ONLY the estimate filter', () => {
      const stateService = TestBed.inject(StateService);
      const summaryFacade = TestBed.inject(SummaryFacade);
      const estimateIdSubject = new BehaviorSubject('selected-estimate-1');
      const isFilteringSubject = new BehaviorSubject(true);

      stateService.selectedEstimateId$ = estimateIdSubject.asObservable();
      summaryFacade.areMissingLaborItemsFiltered$ = isFilteringSubject.asObservable();
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);

      const fixture = TestBed.inject(FilteringService);

      let filterResult;
      fixture.filter$.subscribe((filter) => (filterResult = filter));

      isFilteringSubject.next(false);
      estimateIdSubject.next('selected-estimate-2');

      expect(filterResult).toEqual([['estimateId', '=', 'selected-estimate-2']]);
    });

    it('should apply the latest active filter when the filters are changed', () => {
      const stateService = TestBed.inject(StateService);
      const summaryFacade = TestBed.inject(SummaryFacade);

      const isFilteringLaborSubject = new BehaviorSubject(false);
      const isFilteringMissingPriceSubject = new BehaviorSubject(false);
      const isFilteringPriceUpdateSubject = new BehaviorSubject(false);

      stateService.selectedEstimateId$ = of('selected-estimate-1');
      summaryFacade.areMissingLaborItemsFiltered$ = isFilteringLaborSubject.asObservable();
      summaryFacade.areMissingPriceItemsFiltered$ = isFilteringMissingPriceSubject.asObservable();
      summaryFacade.arePricingUpdateItemsFiltered$ = isFilteringPriceUpdateSubject.asObservable();
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);

      const fixture = TestBed.inject(FilteringService);

      let filterResult;
      fixture.filter$.subscribe((filter) => (filterResult = filter));

      // apply missing price filter
      isFilteringMissingPriceSubject.next(true);
      isFilteringLaborSubject.next(false);
      isFilteringPriceUpdateSubject.next(false);

      // apply missing labor filter
      isFilteringMissingPriceSubject.next(false);
      isFilteringLaborSubject.next(true);
      isFilteringPriceUpdateSubject.next(false);

      // apply price update filter
      isFilteringMissingPriceSubject.next(false);
      isFilteringLaborSubject.next(false);
      isFilteringPriceUpdateSubject.next(true);

      // apply missing price filter again
      isFilteringMissingPriceSubject.next(true);
      isFilteringLaborSubject.next(false);
      isFilteringPriceUpdateSubject.next(false);

      expect(filterResult).toEqual([
        ['estimateId', '=', 'selected-estimate-1'],
        'and', 
        ['netPrice', '=', 0]
      ]);
    });
  });
});

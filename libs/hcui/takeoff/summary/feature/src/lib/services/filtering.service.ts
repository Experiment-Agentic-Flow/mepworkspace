import { Injectable } from '@angular/core';
import { SummaryFacade, StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { combineLatest, merge, Observable } from 'rxjs';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';

enum FilterKey {
  Estimate,
  MissingLabor,
  MissingPrice,
  PriceUpdate,
  And,
}
interface FilterInfo {
  key: FilterKey;
  isActive: boolean;
  filter: string | any[];
}

@Injectable({
  providedIn: 'root',
})
export class FilteringService {
  filter$: Observable<string | any[]>;

  constructor(
    private stateService: StateService,
    private summaryFacade: SummaryFacade
  ) {
    const estimateFilter$ = this.stateService.selectedEstimateId$.pipe(
      map(
        (estimateId) =>
          ({ key: FilterKey.Estimate, isActive: true, filter: ['estimateId', '=', estimateId] }) as FilterInfo
      )
    );

    const missingLaborfilter$ = this.summaryFacade.areMissingLaborItemsFiltered$.pipe(
      map(
        (filterActive) =>
          ({
            key: FilterKey.MissingLabor,
            isActive: filterActive,
            filter: [['labor', '=', 0], 'and', ['isDesignation', '=', false]],
          }) as FilterInfo
      )
    );

    const missingPriceFilter$ = this.summaryFacade.areMissingPriceItemsFiltered$.pipe(
      map(
        (filterActive) =>
          ({
            key: FilterKey.MissingPrice,
            isActive: filterActive,
            filter: [['netPrice', '=', 0], 'and', ['isDesignation', '=', false]],
          }) as FilterInfo
      )
    );

    const priceUpdateFilter$ = this.summaryFacade.arePricingUpdateItemsFiltered$.pipe(
      withLatestFrom(this.summaryFacade.priceUpdateEstimateLineItems$),
      map(([filterActive, items]) => {
        const itemsFilter = [];
        items.forEach((item, index) => {
          itemsFilter.push(['itemId', '=', item.itemId]);
          if (items.length - 1 !== index) {
            itemsFilter.push('or');
          }
        });
        return { key: FilterKey.PriceUpdate, isActive: filterActive, filter: itemsFilter } as FilterInfo;
      })
    );

    this.filter$ = estimateFilter$.pipe(
      switchMap((estimateFilter) => {
        let filters: FilterInfo[] = [estimateFilter];
        return combineLatest([missingPriceFilter$, missingLaborfilter$, priceUpdateFilter$]).pipe(
          map((appliedFilters) => appliedFilters.find((x) => x.isActive)),
          map((appliedFilter) => {
            // Currently we only support a single filter at a time so we can remove all but the estimate filter.
            filters = filters.filter((existingFilter) => existingFilter.key === estimateFilter.key);

            if (appliedFilter) {
              filters.push(appliedFilter);
            }
            return filters;
          })
        );
      }),
      map((allFilters) => {
        // join all the filters with 'and' condition.
        const filter = [];
        allFilters.forEach((filterInfo, index) => {
          filter.push(filterInfo.filter);
          if (allFilters.length - 1 !== index) {
            filter.push('and');
          }
        });
        return filter;
      })
    );
  }
}

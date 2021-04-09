import { Injectable } from '@angular/core';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { combineLatest, concat, merge, Observable } from 'rxjs';
import { map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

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

  constructor(private stateService: StateService, private summaryFacade: SummaryFacade) {
    const estimateFilter$ = this.stateService.selectedEstimateId$.pipe(
      map((estimateId) => [{ key: FilterKey.Estimate, isActive: true, filter: ['estimateId', '=', estimateId] }])
    );

    const missingLaborfilter$ = this.summaryFacade.areMissingLaborItemsFiltered$.pipe(
      map(filterActive => [<FilterInfo>{ key: FilterKey.MissingLabor, isActive: filterActive, filter: ['labor', '=', 0] }])
    );


    const missingPriceFilter$ = this.summaryFacade.areMissingPriceItemsFiltered$.pipe(
      map(filterActive => [<FilterInfo>{ key: FilterKey.MissingPrice, isActive: filterActive, filter: ['netPrice', '=', 0] }])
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
        return [<FilterInfo>{ key: FilterKey.PriceUpdate, isActive: filterActive, filter: itemsFilter }];
      })
    )

    this.filter$ = estimateFilter$.pipe(
      switchMap(([estimateFilter]: FilterInfo[]) => {
        let filters: FilterInfo[] = [estimateFilter];
        return merge(missingPriceFilter$, missingLaborfilter$, priceUpdateFilter$).pipe(
          map((latestFilter) => {
            // Currently we only support a single filter at a time so we can remove all but the estimate filter.
            // If we want to have multiple filters applied we would want to update / insert the latestFilter without filtering out the existing.
            filters = filters.filter((existingFilter) => existingFilter.key === estimateFilter.key);
            
            if (latestFilter.length > 0) {
              filters.push(latestFilter[0]);
            }
            return filters.filter((filter) => filter.isActive);
          })
        );
      }),
      map((activeFilters) => {
        const filter = [];
        activeFilters.forEach((filterInfo, index) => {
          filter.push(filterInfo.filter);
          if (activeFilters.length - 1 !== index) {
            filter.push('and');
          }
        });
        return filter;
      })
    );
  }
}

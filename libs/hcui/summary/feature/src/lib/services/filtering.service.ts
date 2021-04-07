import { Injectable } from '@angular/core';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { BehaviorSubject, concat, merge, Observable } from 'rxjs';
import { filter, map, mergeAll, scan, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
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
  private filtersSubject = new BehaviorSubject<FilterInfo[]>([]);

  filter$: Observable<string | any[]>;
  //isMissingPriceFilterActive$: Observable<boolean>;
  //isMissingLaborFilterActive$: Observable<boolean>;
  //isPriceUpdateFilterActive$: Observable<boolean>;

  constructor(private stateService: StateService, private summaryFacade: SummaryFacade) {
    const estimateFilter$ = this.stateService.selectedEstimateId$.pipe(
      map((estimateId) => [{ key: FilterKey.Estimate, isActive: true, filter: ['estimateId', '=', estimateId] }])
    );

    const missingPriceFilter$ = this.summaryFacade.areMissingPriceItemsFiltered$.pipe(
      tap(() => console.log("missingPriceFilter$")),
      map(filterActive => [<FilterInfo>{ key: FilterKey.MissingPrice, isActive: filterActive, filter: ['netPrice', '=', 0] }])
    );

    const missingLaborfilter$ = this.summaryFacade.areMissingLaborItemsFiltered$.pipe(
      tap(() => console.log("missingLaborfilter$")),
      map(filterActive => [<FilterInfo>{ key: FilterKey.MissingLabor, isActive: filterActive, filter: ['labor', '=', 0] }])
    );

    const priceUpdateFilter$ = this.summaryFacade.arePricingUpdateItemsFiltered$.pipe(
      tap(() => console.log("priceUpdateFilter$")),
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
            // If we want to have multiple filters applied we would want to update / insert the latestFilter without filtering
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
        console.dir(JSON.stringify(filter));
        return filter;
      })
    );

    // this.isMissingLaborFilterActive$ = this.filtersSubject
    //   .asObservable()
    //   .pipe(map((filters) => filters.some((filter) => filter.key === FilterKey.MissingLabor && filter.isActive)));

    // this.isMissingPriceFilterActive$ = this.filtersSubject
    //   .asObservable()
    //   .pipe(map((filters) => filters.some((filter) => filter.key === FilterKey.MissingPrice && filter.isActive)));

    // this.isPriceUpdateFilterActive$ = this.filtersSubject
    //   .asObservable()
    //   .pipe(map((filters) => filters.some((filter) => filter.key === FilterKey.PriceUpdate && filter.isActive)));
  }

  applyMissingLaborFilter(filterActive: boolean) {
    this.filtersSubject.next([{ key: FilterKey.MissingLabor, isActive: filterActive, filter: ['labor', '=', 0] }]);
  }

  applyMissingNetPriceFilter(filterActive: boolean) {
    this.filtersSubject.next([{ key: FilterKey.MissingPrice, isActive: filterActive, filter: ['netPrice', '=', 0] }]);
  }

  applyPriceUpdateFilter(filterActive: boolean) {
    // Get price updates item ids
    this.summaryFacade.priceUpdateEstimateLineItems$.pipe(take(1)).subscribe((items) => {
      const itemsFilter = [];
      items.forEach((item, index) => {
        itemsFilter.push(['itemId', '=', item.itemId]);
        if (items.length - 1 !== index) {
          itemsFilter.push('or');
        }
      });
      this.filtersSubject.next([{ key: FilterKey.PriceUpdate, isActive: filterActive, filter: itemsFilter }]);
    });
  }

  clearFilters() {
    this.filtersSubject.next([]);
  }
}

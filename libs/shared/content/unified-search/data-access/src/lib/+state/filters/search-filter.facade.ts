import { Injectable } from '@angular/core';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchFilterQuery from './search-filter.selectors';
import { ScopedStore } from '../scope/scoped.store';
import { ResultFilterFacade } from '../result-filter/result-filter.facade';
import { Observable, combineLatest, map } from 'rxjs';
import { SearchFilterCategory } from '../../models/search-filter-category';

@Injectable()
export class SearchFilterFacade {
  isLoadingfilters$ = this.store.select(SearchFilterQuery.getIsLoadingFilters);
  filterCategories$ = this.store.select(SearchFilterQuery.getFilterCategories);
  selectedFilterCategories$ = this.store.select(SearchFilterQuery.getSelectedFilterCategories);
  combinedFilterCategories$: Observable<SearchFilterCategory[]>;

  constructor(private store: ScopedStore, private resultFilterFacade: ResultFilterFacade, ) {
    this.combinedFilterCategories$ = combineLatest([this.selectedFilterCategories$, this.resultFilterFacade.selectedFilterCategories$]).pipe(      
          map(([selectedFilterCategories, resultFilterCategories]) => {
            const combinedFilterCategories: SearchFilterCategory[] = [];
    
            if (selectedFilterCategories) {
              const filterCategories: SearchFilterCategory[] = [...selectedFilterCategories] as SearchFilterCategory[];
              combinedFilterCategories.push(...filterCategories);
            }
    
            if (resultFilterCategories) {
              const resultFilterCategoriesAsSearchFilterCategories =
                resultFilterCategories.map((filterCategory) => ({
                  filterKey: filterCategory.filterKey,
                  filterValue: filterCategory.filterItems
                } as SearchFilterCategory));
    
              combinedFilterCategories.push(...resultFilterCategoriesAsSearchFilterCategories);
            }
            return combinedFilterCategories;
          }));
  }

  

  updateSelectedFilterCategories(filterIds: string[]) {
    this.store.dispatch(SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: filterIds }));
  }
}

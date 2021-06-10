import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import * as SearchFilterActions from './search-filter.actions';
import { Store } from '@ngrx/store';
import { of, EMPTY } from 'rxjs';
import * as SearchFilterQuery from './search-filter.selectors';
import { tap } from 'rxjs/operators';
import { SearchFilterFacade } from './search-filter.facade';

describe('SearchFilterFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchFilterFacade, provideMockStore()],
    });
  });

  describe('filterCategories$', () => {
    it('should query state for filter categories', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === SearchFilterQuery.getFilterCategories) {
          return of(['filter-1', 'filter-2']);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SearchFilterFacade);

      const emits = [];
      subject.filterCategories$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(['filter-1', 'filter-2']);
    });
  });

  describe('selectedFilterCategories$', () => {
    it('should query state for filter categories', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === SearchFilterQuery.getSelectedFilterCategories) {
          return of(['selected-filter-1', 'selected-filter-2']);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SearchFilterFacade);

      const emits = [];
      subject.selectedFilterCategories$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(['selected-filter-1', 'selected-filter-2']);
    });
  });

  describe('filterCategorySelected', () => {
    it('should dispatch an action to store the selected filter', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <SearchFilterFacade>TestBed.inject(SearchFilterFacade);

      subject.updateSelectedFilterCategories(['filter-id-1']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['filter-id-1'] })
      );
    });
  });
});

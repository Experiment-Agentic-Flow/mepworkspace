import { TestBed } from '@angular/core/testing';
import * as SearchFilterActions from './search-filter.actions';
import { of, EMPTY } from 'rxjs';
import * as SearchFilterQuery from './search-filter.selectors';
import { SearchFilterFacade } from './search-filter.facade';
import { MockService } from 'ng-mocks';
import { ScopedStore } from '../scope/scoped.store';
import { ResultFilterFacade } from '../result-filter/result-filter.facade';
import { ResultFilterCategory } from '../../models/result-filter-category';
import { SearchFilterCategory } from '../../models/search-filter-category';

describe('SearchFilterFacade', () => {
  const scopedStoreStub = MockService(ScopedStore, { select: () => EMPTY });
  beforeEach(() => {
    const resultFilterFacade = MockService(ResultFilterFacade, {
      selectedFilterCategories$: of([]),
    });

    TestBed.configureTestingModule({
      providers: [
        SearchFilterFacade,
        { provide: ScopedStore, useFactory: () => scopedStoreStub },
        { provide: ResultFilterFacade, useFactory: () => resultFilterFacade },
      ],
    });
  });

  describe('filterCategories$', () => {
    it('should query state for filter categories', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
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
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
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

  describe('combinedSelectedFilterCategories$', () => {
    it('should combine selected filter categories from the results facade and the store into one list', () => {
      const resultFilterFacade = TestBed.inject(ResultFilterFacade);
      resultFilterFacade.selectedFilterCategories$ = of([
        { filterKey: 'manufacturer', filterItems: ['ABB, EDD'] } as ResultFilterCategory,
      ]);
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchFilterQuery.getSelectedFilterCategories) {
            return of([{ filterKey: 'productClass', filterValue: ['product-class-1'] }]);
          }
          return EMPTY;
        });

      const subject = TestBed.inject(SearchFilterFacade);

      const emits = [];
      subject.combinedSelectedFilterCategories$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual([
        { filterKey: 'productClass', filterValue: ['product-class-1'] },
        { filterKey: 'manufacturer', filterValue: ['ABB, EDD'] },
      ]);
    });
  });

  describe('filterCategorySelected', () => {
    it('should dispatch an action to store the selected filter', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = <SearchFilterFacade>TestBed.inject(SearchFilterFacade);

      subject.updateSelectedFilterCategories(['filter-id-1']);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['filter-id-1'] })
      );
    });
  });
});

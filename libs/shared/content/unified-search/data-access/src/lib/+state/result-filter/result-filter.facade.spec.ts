import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ScopedStore } from '../scope/scoped.store';
import { ResultFilterFacade } from './result-filter.facade';
import * as ResultFilterActions from './result-filter.actions';
import * as ResultFilterQuery from './result-filter.selectors';

describe('ResultFilterFacade', () => {
  const scopedStoreStub = MockService(ScopedStore, { select: () => EMPTY });
  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [ResultFilterFacade, { provide: ScopedStore, useFactory: () => scopedStoreStub }],
    });
  });

  describe('isPanelOpen$', () => {
    it('should query state for result filter panel is open', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === ResultFilterQuery.getResultFilterPanelOpen) {
            return of(true);
          }
          return EMPTY;
        });

      const subject = TestBed.inject(ResultFilterFacade);

      const emits = [];
      subject.isPanelOpen$.subscribe((result) => emits.push(result));

      expect(emits[0]).toBeTruthy();
    });
  });

  describe('applyResultFilters', () => {
    it('should dispatch an action to apply result filters', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(ResultFilterFacade);

      subject.resultFiltersApplied([
        {
          filterKey: 'manufacturerName',
          filterTitle: 'Manufacturer',
          filterItems: ['manufacturer1', 'manufacturer2'],
        },
      ]);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ResultFilterActions.resultFiltersApplied({
          filterCategories: [
            {
              filterKey: 'manufacturerName',
              filterTitle: 'Manufacturer',
              filterItems: ['manufacturer1', 'manufacturer2'],
            },
          ],
        })
      );
    });
  });

  describe('closeResultFilterPanel', () => {
    it('should dispatch an action to close result filter panel open', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(ResultFilterFacade);

      subject.closeResultFilterPanel();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ResultFilterActions.closeResultFilterPanel());
    });
  });

  describe('loadResultFilters', () => {
    it('should dispatch an action to load result filters', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(ResultFilterFacade);

      subject.loadResultFilters();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ResultFilterActions.loadResultFilters());
    });
  });

  describe('openResultFilterPanel', () => {
    it('should dispatch an action to open result filter panel open', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(ResultFilterFacade);

      subject.openResultFilterPanel();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ResultFilterActions.openResultFilterPanel());
    });
  });

  describe('clearFiltersApplied', () => {
    it('should dispatch an action to clear all the filters applied', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(ResultFilterFacade);

      subject.clearFiltersApplied();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ResultFilterActions.clearFiltersApplied());
    });
  });

  describe('clearFiltersApplied', () => {
    it('should dispatch an action to clear the selected filter', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(ResultFilterFacade);

      subject.clearSelectedFilter('selectedFilterText');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ResultFilterActions.clearSelectedFilter({ selectedFilter: 'selectedFilterText' })
      );
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ScopedStore } from '../scope/scoped.store';
import { ResultsFilterFacade } from './results-filter.facade';
import * as ResultsFilterActions from './results-filter.actions';
import * as ResultsFilterQuery from './results-filter.selectors';

describe('ResultsFilterFacade', () => {
  const scopedStoreStub = MockService(ScopedStore, { select: () => EMPTY });
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ResultsFilterFacade, { provide: ScopedStore, useFactory: () => scopedStoreStub }],
    });
  });

  describe('isPanelOpen$', () => {
    it('should query state for results filter panel is open', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jasmine.createSpy('select').and.callFake((selector) => {
        if (selector === ResultsFilterQuery.getResultsFilterPanelOpen) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(ResultsFilterFacade);

      const emits = [];
      subject.isPanelOpen$.subscribe((result) => emits.push(result));

      expect(emits[0]).toBeTruthy();
    });
  });

  describe('openResultsFilterPanel', () => {
    it('should dispatch an action to open results filter panel', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ResultsFilterFacade);

      subject.openResultsFilterPanel();

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ResultsFilterActions.toggleResultsFilterPanelOpen({ isOpen: true })
      );
    });
  });

  describe('closeResultsFilterPanel', () => {
    it('should dispatch an action to close results filter panel', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ResultsFilterFacade);

      subject.closeResultsFilterPanel();

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ResultsFilterActions.toggleResultsFilterPanelOpen({ isOpen: false })
      );
    });
  });
});

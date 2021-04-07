import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';

import * as DirectCostsActions from './direct-costs.actions';
import { directCostsQuery } from './direct-costs.selectors';
import { DirectCostsFacade } from './direct-costs.facade';

describe('DirectCostsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DirectCostsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DirectCostsFacade);
    expect(subject).toBeTruthy();
  });

  describe('isPanelOpened$', () => {
    it('should return the toggle status of the Direct Costs side panel', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === directCostsQuery.getIsPanelOpened) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(DirectCostsFacade);

      const emits = [];
      subject.isPanelOpened$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(true);
    });
  });

  describe('togglePanel', () => {
    it('should dispatch an action to toggle the Direct Costs side panel', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(DirectCostsFacade);

      subject.togglePanel(true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(DirectCostsActions.togglePanel({ opened: true }));
    });
  });
});

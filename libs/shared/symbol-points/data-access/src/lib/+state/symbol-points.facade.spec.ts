import { TestBed } from '@angular/core/testing';
import {  Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { SymbolPointsFacade } from './symbol-points.facade';
import { symbolPointsQuery } from './symbol-points.selectors';
import * as SymbolPointsActions from './symbol-points.actions';
import {EMPTY, of} from 'rxjs';


describe('SymbolPointsFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SymbolPointsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SymbolPointsFacade);
    expect(subject).toBeTruthy();
  });

  describe('allSymbolPoints$', () => {
    it('should return the allSymbolPoints$', () => {
      const isLoading = false;
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === symbolPointsQuery.getSymbolPoints) {
          return of(false);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(SymbolPointsFacade);
      const emits = [];
      subject.allSymbolPoints$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(isLoading);
    });
  });

  it('loadSymbolPointIDs() should dispatch the action loadSymbolPointIDs to load symbol points', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = SymbolPointsActions.loadSymbolPointIDs();
    const subject = TestBed.inject(SymbolPointsFacade);
    subject.loadSymbolPointIDs();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  })
  
});

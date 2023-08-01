import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as AssemblyTakeoffAction from '../assembly-takeoff.actions';
import { AssemblyTakeoffSearchFacade } from './assembly-takeoff-search.facade';

describe('AssemblyTakeoffSearchFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffSearchFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('contentSelected', () => {
    it('should dispatch the content selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyTakeoffSearchFacade);
      subject.contentSelected('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.contentSelected({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as LibraryTakeoffAction from '../library-takeoff.actions';
import { LibraryTakeoffSearchFacade } from './library-takeoff-search.facade';

describe('LibraryTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffSearchFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('contentSelected', () => {
    it('should dispatch the content selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffSearchFacade);
      subject.contentSelected('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        LibraryTakeoffAction.contentSelected({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });
});

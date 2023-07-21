import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import * as LibraryTakeoffSelector from './library-takeoff.selectors';

describe('LibraryTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('libraryContentSelected', () => {
    it('should dispatch the libraryContentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffFacade);
      subject.libraryContentSelected('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        LibraryTakeoffAction.libraryContentSelected({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });
});

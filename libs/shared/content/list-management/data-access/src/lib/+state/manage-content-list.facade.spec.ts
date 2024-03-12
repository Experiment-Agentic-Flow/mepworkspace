import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ContentListAction from './content-list-management.actions';
import { ManageContentListFacade } from './manage-content-list.facade';

describe('ManageContentListFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ManageContentListFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(ManageContentListFacade);
    expect(subject).toBeTruthy();
  });

  describe('isListNotUnique$', () => {
    [ContentListAction.listAddedDuplicateNameFailure, ContentListAction.listRenamedDuplicateNameFailure].forEach(
      (action) => {
        it(`should indicate list is duplicate when action ${action().type} emitted`, () => {
          const subject = TestBed.inject(ManageContentListFacade);
          const emits = [];

          subject.isListNotUnique$.subscribe((emit) => emits.push(emit));

          // Act
          actions$.next(action());

          // Assert
          expect(emits.length).toEqual(1);
        });
      }
    );
  });
});

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContentListManagementActions from './content-list-management.actions';
import { ContentListGridFacade } from './content-list-grid.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ContentListGridFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContentListGridFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentListGridFacade);
    expect(subject).toBeTruthy();
  });

  it('itemDeleted should dispatch itemDeleted action', () => {
    const storeMock = TestBed.inject(MockStore);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ContentListGridFacade);
    const listId = '1';
    const itemId = '2';

    subject.itemDeleted(listId, itemId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ContentListManagementActions.itemDeleted({ listId: listId, itemId: itemId })
    );
  });
});

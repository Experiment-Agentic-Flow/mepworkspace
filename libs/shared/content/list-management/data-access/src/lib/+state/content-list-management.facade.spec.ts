import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContentListManagementActions from './content-list-management.actions';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentListManagementFacade } from './content-list-management.facade';

describe('ContentListManagementFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContentListManagementFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('showSanitizedContent', () => {
    it('should dispatch an showSanitizedContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContentListManagementFacade);

      // Act
      subject.showSanitizedContent();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.showSanitizedContent());
    });
  });

  describe('clearState', () => {
    it('should dispatch an clearState action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContentListManagementFacade);

      // Act
      subject.clearState();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ContentListManagementActions.clearState());
    });
  });
});

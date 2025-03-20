import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ContextActions from './context.actions';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContextFacade } from './context.facade';

describe('ContextFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ContextFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('showSanitizedContent', () => {
    it('should dispatch an showSanitizedContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContextFacade);

      // Act
      subject.showSanitizedContent();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ContextActions.showSanitizedContent());
    });
  });

  describe('showOrderedContent', () => {
    it('should dispatch an showOrderedContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContextFacade);

      // Act
      subject.showOrderedContent();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ContextActions.showOrderedContent());
    });
  });

  describe('clearSanitizedView', () => {
    it('should dispatch an clearSanitizedView action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContextFacade);

      // Act
      subject.clearSanitizedView();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ContextActions.clearSanitizedView());
    });
  });

  describe('acceptAllSanitizedItems', () => {
    it('should dispatch an acceptAllSanitizedItems action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ContextFacade);

      // Act
      subject.acceptAllSanitizedItems();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(ContextActions.acceptAllSanitizedItems());
    });
  });
});

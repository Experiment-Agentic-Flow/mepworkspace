import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameDrawingsSelectionFacade } from './auto-rename-drawings-selection.facade';

describe('AutoRenameDrawingsSelectionFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutoRenameDrawingsSelectionFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('isPopupOpen$', () => {
    it('should provide the drawings selection popup open from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getIsDrawingsSelectionPopupOpen, true);

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      let isDrawingsSelectionPopupOpen;
      subject.isPopupOpen$.subscribe((isPopupOpen) => (isDrawingsSelectionPopupOpen = isPopupOpen));

      expect(isDrawingsSelectionPopupOpen).toBeTruthy();
    });
  });

  describe('cancelled', () => {
    it('should dispatch the drawings selection cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      subject.popupCancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsSelectionPopupCancelled());
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameDrawingsContainerFacade } from './auto-rename-drawings-container.facade';
import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';

describe('AutoRenameDrawingsContainerFacade', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [AutoRenameDrawingsContainerFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('activeSnapshotMode$', () => {
    it('should provide active snapshot mode from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getActiveSnapshotMode, SnapshotMode.DrawingName);

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);
      let activeSnapshotMode;
      subject.activeSnapshotMode$.subscribe((response) => (activeSnapshotMode = response));

      expect(activeSnapshotMode).toEqual(SnapshotMode.DrawingName);
    });
  });

  describe('isDrawingsSelectionPopupOpen$', () => {
    it('should provide the drawings selection popup open from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getIsDrawingsSelectionPopupOpen, true);

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);
      let isDrawingsSelectionPopupOpen;
      subject.isDrawingsSelectionPopupOpen$.subscribe((isOpen) => (isDrawingsSelectionPopupOpen = isOpen));

      expect(isDrawingsSelectionPopupOpen).toBeTruthy();
    });
  });

  describe('isSnapshotSelectionPanelOpen', () => {
    it('should provide the snapshot selection panel open from state ', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getIsSnapshotSelectionPanelOpen, true);

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);

      expect(subject.isSnapshotSelectionPanelOpen()).toBeTruthy();
    });
  });

  describe('destroyed', () => {
    it('should dispatch the auto rename container destroyed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);
      subject.destroyed();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.autoRenameContainerDestroyed());
    });
  });

  describe('snapshotSelectionPanelClosed', () => {
    it('should dispatch an event when snapshot selection panel closed', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);
      subject.snapshotSelectionPanelClosed();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelClosed());
    });
  });

  describe('snapshotSelectionSnackbarCancelClicked', () => {
    it('should dispatch an event when snapshot selection snackbar cancel clicked', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);
      subject.snapshotSelectionSnackbarCancelClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionSnackbarCancelClicked());
    });
  });
});

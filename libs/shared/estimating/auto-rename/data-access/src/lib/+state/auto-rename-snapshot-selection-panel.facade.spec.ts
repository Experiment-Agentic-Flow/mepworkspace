import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameSnapshotSelectionPanelFacade } from './auto-rename-snapshot-selection-panel.facade';

describe('AutoRenameSnapshotSelectionPanelFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AutoRenameSnapshotSelectionPanelFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('drawingNameSnapshotImageUrl$', () => {
    it('should provide the drawing name snapshot image url from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getDrawingNameSnapshotImageUrl, 'url');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let drawingNameSnapshotImageUrl;
      subject.drawingNameSnapshotImageUrl$.subscribe((url) => (drawingNameSnapshotImageUrl = url));

      expect(drawingNameSnapshotImageUrl).toEqual('url');
    });
  });

  describe('isDrawingNameSnapshotAreaSelected$', () => {
    it('should provide the drawing name snapshot area selected from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getIsDrawingNameSnapshotAreaSelected, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let isDrawingNameSnapshotAreaSelected;
      subject.isDrawingNameSnapshotAreaSelected$.subscribe(
        (selected) => (isDrawingNameSnapshotAreaSelected = selected)
      );

      expect(isDrawingNameSnapshotAreaSelected).toBeTruthy();
    });
  });

  describe('isOpen$', () => {
    it('should provide the snapshot selection panel open from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getIsSnapshotSelectionPanelOpen, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let isOpen;
      subject.isOpen$.subscribe((response) => (isOpen = response));

      expect(isOpen).toBeTruthy();
    });
  });

  describe('isSheetNumberSnapshotAreaSelected$', () => {
    it('should provide the sheet number snapshot area selected from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getIsSheetNumberSnapshotAreaSelected, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let isSheetNumberSnapshotAreaSelected;
      subject.isSheetNumberSnapshotAreaSelected$.subscribe(
        (selected) => (isSheetNumberSnapshotAreaSelected = selected)
      );

      expect(isSheetNumberSnapshotAreaSelected).toBeTruthy();
    });
  });

  describe('sheetNumberSnapshotImageUrl$', () => {
    it('should provide the drawing name snapshot image url from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getSheetNumberSnapshotImageUrl, 'url');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let sheetNumberSnapshotImageUrl;
      subject.sheetNumberSnapshotImageUrl$.subscribe((url) => (sheetNumberSnapshotImageUrl = url));

      expect(sheetNumberSnapshotImageUrl).toEqual('url');
    });
  });

  describe('continueClicked', () => {
    it('should dispatch the snapshot selection panel continue clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelContinueClicked());
    });
  });

  describe('cancelClicked', () => {
    it('should dispatch the snapshot selection panel cancel clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.cancelClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelCancelClicked());
    });
  });

  describe('drawingNameSnapshotAreaSelected', () => {
    it('should dispatch the drawing name snapshot area selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.drawingNameSnapshotAreaSelected();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingNameSnapshotAreaSelected());
    });
  });

  describe('drawingNameSnapshotEditSelectionClicked', () => {
    it('should dispatch the drawing name snapshot edit selection clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.drawingNameSnapshotEditSelectionClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingNameSnapshotEditSelectionClicked());
    });
  });

  describe('sheetNumberSnapshotAreaSelected', () => {
    it('should dispatch the sheet number snapshot area selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.sheetNumberSnapshotAreaSelected();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.sheetNumberSnapshotAreaSelected());
    });
  });

  describe('sheetNumberSnapshotEditSelectionClicked', () => {
    it('should dispatch the sheet number snapshot edit selection clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.sheetNumberSnapshotEditSelectionClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.sheetNumberSnapshotEditSelectionClicked());
    });
  });
});

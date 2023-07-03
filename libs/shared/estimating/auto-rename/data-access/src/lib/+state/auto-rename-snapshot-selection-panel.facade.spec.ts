import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameSnapshotSelectionPanelFacade } from './auto-rename-snapshot-selection-panel.facade';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';

describe('AutoRenameSnapshotSelectionPanelFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AutoRenameSnapshotSelectionPanelFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('isPanelOpen$', () => {
    it('should provide the snapshot selection panel open from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getIsSnapshotSelectionPanelOpen, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let isSnapshotSelectionPanelOpen;
      subject.isOpen$.subscribe((isOpen) => (isSnapshotSelectionPanelOpen = isOpen));

      expect(isSnapshotSelectionPanelOpen).toBeTruthy();
    });
  });

  describe('isDrawingNameSnapshotAreaSelected$', () => {
    it('should provide the drawing name snapshot area selected from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getIsDrawingNameSnapshotAreaSelected, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let isDrawingNameSnapshotAreaSelected;
      subject.isDrawingNameSnapshotAreaSelected$.subscribe(
        (selected) => (isDrawingNameSnapshotAreaSelected = selected)
      );

      expect(isDrawingNameSnapshotAreaSelected).toBeTruthy();
    });
  });

  describe('drawingNameSnapshotImageUrl$', () => {
    it('should provide the drawing name snapshot image url from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getDrawingNameSnapshotImageUrl, 'url');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      let drawingNameSnapshotImageUrl;
      subject.drawingNameSnapshotImageUrl$.subscribe((url) => (drawingNameSnapshotImageUrl = url));

      expect(drawingNameSnapshotImageUrl).toEqual('url');
    });
  });

  describe('continueClicked', () => {
    it('should dispatch the snapshot selection panel continue clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelContinueClicked());
    });
  });

  describe('cancelClicked', () => {
    it('should dispatch the snapshot selection panel cancel clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.cancelClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelCancelClicked());
    });
  });

  describe('drawingNameSnapshotAreaSelected', () => {
    it('should dispatch the drawing name snapshot area selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.drawingNameSnapshotAreaSelected();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingNameSnapshotAreaSelected());
    });
  });

  describe('drawingNameSnapshotEditSelectionClicked', () => {
    it('should dispatch the drawing name snapshot edit selection clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      subject.drawingNameSnapshotEditSelectionClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingNameSnapshotEditSelectionClicked());
    });
  });
});

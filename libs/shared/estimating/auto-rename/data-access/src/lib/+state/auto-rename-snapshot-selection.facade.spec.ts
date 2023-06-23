import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameSnapshotSelectionFacade } from './auto-rename-snapshot-selection.facade';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';

describe('AutoRenameSnapshotSelectionFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AutoRenameSnapshotSelectionFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('isPanelOpen$', () => {
    it('should provide the snapshot selection panel open from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getIsSelectionPanelOpen, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      let isSelectionPanelOpen;
      subject.isPanelOpen$.subscribe((isPanelOpen) => (isSelectionPanelOpen = isPanelOpen));

      expect(isSelectionPanelOpen).toBeTruthy();
    });
  });

  describe('isDrawingNameSnapshotAreaSelected$', () => {
    it('should provide the drawing name snapshot area selected from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getIsDrawingNameSnapshotAreaSelected, true);

      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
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

      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      let drawingNameSnapshotImageUrl;
      subject.drawingNameSnapshotImageUrl$.subscribe((url) => (drawingNameSnapshotImageUrl = url));

      expect(drawingNameSnapshotImageUrl).toEqual('url');
    });
  });

  describe('drawingNameSnapshotAreaSelected$', () => {
    it('should subscribe to drawing name snapshot area selected action', () => {
      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      let emit;
      subject.drawingNameSnapshotAreaSelected$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.drawingNameSnapshotAreaSelected());

      expect(emit).toBeTruthy();
    });
  });

  describe('panelCancelClicked$', () => {
    it('should subscribe to snapshot selection panel cancel clicked', () => {
      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      let emit;
      subject.panelCancelClicked$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.snapshotSelectionPanelCancelClicked());

      expect(emit).toBeTruthy();
    });
  });

  describe('continueClicked', () => {
    it('should dispatch the snapshot selection panel continue clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelContinueClicked());
    });
  });

  describe('cancelClicked', () => {
    it('should dispatch the snapshot selection panel cancel clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      subject.cancelClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.snapshotSelectionPanelCancelClicked());
    });
  });

  describe('drawingNameSnapshotAreaSelected', () => {
    it('should dispatch the drawing name snapshot area selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      subject.drawingNameSnapshotAreaSelected();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingNameSnapshotAreaSelected());
    });
  });
});

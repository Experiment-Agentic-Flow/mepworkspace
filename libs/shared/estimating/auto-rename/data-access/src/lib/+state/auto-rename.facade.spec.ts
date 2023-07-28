import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameSelectors from './auto-rename.selectors';
import * as AutoRenameActions from './auto-rename.actions';
import { AutoRenameFacade } from './auto-rename.facade';

describe('AutoRenameFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AutoRenameFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('autoRenameCancelled$', () => {
    it('should subscribe to snapshot selection panel cancel clicked', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.autoRenameCancelled$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.snapshotSelectionPanelCancelClicked());

      expect(emit).toBeTruthy();
    });

    it('should subscribe to auto rename container destroyed action', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.autoRenameCancelled$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.autoRenameContainerDestroyed());

      expect(emit).toBeTruthy();
    });
  });

  describe('autoRenameCompleted$', () => {
    it('should subscribe to rename drawings success', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.autoRenameCompleted$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.renameDrawingsSuccess());

      expect(emit).toBeTruthy();
    });
  });

  describe('snapshotAreaSelected$', () => {
    it('should subscribe to auto rename started action', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.snapshotAreaSelected$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage }));

      expect(emit).toBeTruthy();
    });

    it('should subscribe to drawing name snapshot area selected action', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.snapshotAreaSelected$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.drawingNameSnapshotAreaSelected());

      expect(emit).toBeTruthy();
    });

    it('should subscribe to drawing name snapshot edit selection clicked action', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.snapshotAreaSelected$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.drawingNameSnapshotEditSelectionClicked());

      expect(emit).toBeTruthy();
    });

    it('should subscribe to sheet number snapshot area selected action', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.snapshotAreaSelected$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.sheetNumberSnapshotAreaSelected());

      expect(emit).toBeTruthy();
    });

    it('should subscribe to sheet number snapshot edit selection clicked action', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.snapshotAreaSelected$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.sheetNumberSnapshotEditSelectionClicked());

      expect(emit).toBeTruthy();
    });
  });

  describe('snapshotSelectionCancelled$', () => {
    it('should subscribe to snapshot selection snackbar cancel clicked', () => {
      const subject = TestBed.inject(AutoRenameFacade);
      let emit;
      subject.snapshotSelectionCancelled$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.snapshotSelectionSnackbarCancelClicked());

      expect(emit).toBeTruthy();
    });
  });

  describe('isAutoRenameSnapshotPanelOpen$', () => {
    it('should provide the snapshot selection panel open from state', () => {
      const store = TestBed.inject(MockStore);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AutoRenameSelectors.getIsSnapshotSelectionPanelOpen) {
          return of(true);
        }

        return of(undefined);
      });

      const subject = TestBed.inject(AutoRenameFacade);
      let isAutoRenameSnapshotPanelOpen;
      subject.isAutoRenameSnapshotPanelOpen$.subscribe((response) => (isAutoRenameSnapshotPanelOpen = response));

      expect(isAutoRenameSnapshotPanelOpen).toBeTruthy();
    });
  });

  describe('autoRenameCancelled', () => {
    it('should dispatch the auto rename cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameFacade);
      subject.autoRenameCancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.autoRenameCancelled());
    });
  });

  describe('autoRenameStarted', () => {
    it('should dispatch the auto rename started action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameFacade);
      subject.autoRenameStarted({} as DrawingImage);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );
    });
  });

  describe('snapshotTaken', () => {
    it('should dispatch the auto rename snapshot taken action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameFacade);
      subject.snapshotTaken({} as PatternSearchArea);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.snapshotTaken({ coordinates: {} as PatternSearchArea })
      );
    });
  });
});

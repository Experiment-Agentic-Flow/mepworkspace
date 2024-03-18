import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameSelectors from '../+state/auto-rename.selectors';
import * as AutoRenameActions from '../+state/auto-rename.actions';
import { AutoRenameApiService } from './auto-rename-api.service';

describe('AutoRenameApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AutoRenameApiService, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('autoRenameCancelled$', () => {
    it('should subscribe to snapshot selection panel cancel clicked', () => {
      const subject = TestBed.inject(AutoRenameApiService);
      let emit;
      subject.autoRenameCancelled$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.snapshotSelectionPanelCancelClicked());

      expect(emit).toBeTruthy();
    });

    it('should subscribe to auto rename container destroyed action', () => {
      const subject = TestBed.inject(AutoRenameApiService);
      let emit;
      subject.autoRenameCancelled$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.autoRenameContainerDestroyed());

      expect(emit).toBeTruthy();
    });
  });

  describe('autoRenameCompleted$', () => {
    it('should subscribe to rename drawings success', () => {
      const subject = TestBed.inject(AutoRenameApiService);
      let emit;
      subject.autoRenameCompleted$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.renameDrawingsSuccess());

      expect(emit).toBeTruthy();
    });
  });

  describe('snapshotSelectionStarted$', () => {
    [
      AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage }),
      AutoRenameActions.drawingNameSnapshotAreaSelected(),
      AutoRenameActions.drawingNameSnapshotEditSelectionClicked(),
      AutoRenameActions.sheetNumberSnapshotAreaSelected(),
      AutoRenameActions.sheetNumberSnapshotEditSelectionClicked(),
    ].forEach((testAction) => {
      it(`should emit when the feature is awaiting for a snapshot to be taken`, () => {
        const subject = TestBed.inject(AutoRenameApiService);
        let emit;
        subject.snapshotSelectionStarted$.subscribe(() => (emit = true));

        actions$.next(testAction);

        expect(emit).toBeTruthy();
      });
    });
  });

  describe('snapshotSelectionCancelled$', () => {
    it('should emit when the snapshot selection has been cancelled', () => {
      const subject = TestBed.inject(AutoRenameApiService);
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

      const subject = TestBed.inject(AutoRenameApiService);
      let isAutoRenameSnapshotPanelOpen;
      subject.isAutoRenameSnapshotPanelOpen$.subscribe((response) => (isAutoRenameSnapshotPanelOpen = response));

      expect(isAutoRenameSnapshotPanelOpen).toBeTruthy();
    });
  });

  describe('cancelAutoRename', () => {
    it('should dispatch the auto rename cancel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameApiService);
      subject.cancelAutoRename();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.autoRenameCancelled());
    });
  });

  describe('startAutoRename', () => {
    it('should dispatch the auto rename started action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameApiService);
      subject.startAutoRename({} as DrawingImage);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.autoRenameStarted({ activeDrawingImage: {} as DrawingImage })
      );
    });
  });

  describe('snapshotTaken', () => {
    it('should dispatch the auto rename snapshot taken action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameApiService);
      subject.snapshotTaken({} as PatternSearchArea);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.snapshotTaken({ coordinates: {} as PatternSearchArea })
      );
    });
  });
});

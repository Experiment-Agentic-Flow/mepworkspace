import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as ImportItemsActions from './import-items.actions';
import { signalrConnected } from 'ngrx-signalr-core';
import { ImportItemsService } from '../service/import-items.service';
import { IMPORT_ITEMS_SIGNALR_BASE_CONFIG } from '@hcworkspace/shared/estimating/item-library/tokens';
import { ImportItemsEffects, ngrxSignalr } from './import-items.effects';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsStatus } from '../models/import-items-status.enum';

describe('ImportItemsEffects', () => {
  let actions$: ReplaySubject<any>;

  const importItemsSignalrBaseConfig = { hubName: 'importItems', url: 'test_url' };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const importItemsService = MockService(ImportItemsService, {
      uploadFile() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        ImportItemsEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: ImportItemsService, useFactory: () => importItemsService },
        { provide: IMPORT_ITEMS_SIGNALR_BASE_CONFIG, useFactory: () => importItemsSignalrBaseConfig },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('uploadFile$', () => {
    it('uploadFile should dispatch a createSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'createSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const emits = [];
      const id = 'id';
      const file = new File([''], 'filename');
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });
      subject.uploadFile$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${id}`,
        hubName: importItemsSignalrBaseConfig.hubName,
        automaticReconnect: true,
      };

      // Act
      actions$.next(ImportItemsActions.uploadFile({ file }));

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('listenToPricingUpdateEvents$', () => {
    [
      {
        eventName: ImportItemsStatus.fileUploadInProgress,
        returnValue: '50',
        action: ImportItemsActions.fileUploadInProgress({ progressValue: '50' }),
      },
      {
        eventName: ImportItemsStatus.fileUploadCompleted,
        action: ImportItemsActions.fileUploadCompleted(),
      },
    ].forEach((input) => {
      it(`should start hub, handle ${input.eventName} event`, () => {
        const hub = {
          hubName: importItemsSignalrBaseConfig.hubName,
          url: importItemsSignalrBaseConfig.url,
        };
        const signalRHub: any = {
          on: jest.fn(),
        };
        signalRHub.on.mockImplementation((eventName) => {
          if (eventName === input.eventName) {
            return of(input.returnValue);
          }

          return EMPTY;
        });
        const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
        const subject = TestBed.inject(ImportItemsEffects);
        subject.listenToImportItemsEvents$.subscribe();

        actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
        const emits = [];
        switchMapHubToActionSpyOn.mock.calls[0]
          [0]({ hub: signalRHub } as any)
          .subscribe((response) => emits.push(response));

        expect(emits[0]).toEqual(input.action);
      });
    });
  });

  describe('importItemsSignalRHubStarted$', () => {
    it('should start uploading file when import item signalr hub started', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id: 'id',
        file: new File([''], 'filename'),
        progressValue: 0,
      });

      const emits = [];
      subject.importItemsSignalRHubStarted$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        signalrConnected({
          url: `${importItemsSignalrBaseConfig.url}?groupId=id`,
        } as any)
      );

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.fileUploadStarted());
    });
  });

  describe('fileUploadStarted$', () => {
    it('should start file upload and return no action', () => {
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'uploadFile').mockReturnValue(of(true));

      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });

      const emits = [];
      subject.fileUploadStarted$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.fileUploadStarted());

      // Assert
      expect(emits).toEqual([{ type: 'NO_ACTION' }]);
      expect(importItemsService.uploadFile).toHaveBeenCalledWith(id, file);
    });
  });

  describe('fileUploadCancelled$', () => {
    it('fileUploadCancelled should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });
      const emits = [];
      subject.fileUploadCancelled$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${id}`,
        hubName: importItemsSignalrBaseConfig.hubName,
      };

      // Act
      actions$.next(ImportItemsActions.fileUploadCancelled());

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });

    it('fileUploadCancelled should dispatch a clear selected file action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });
      const emits = [];
      subject.fileUploadCancelled$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.fileUploadCancelled());

      // Assert
      expect(emits[1]).toEqual(ImportItemsActions.clearSelectedFile());
    });
  });

  describe('fileImportCancelled$', () => {
    it('fileImportCancelled should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });
      const emits = [];
      subject.fileImportCancelled$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${id}`,
        hubName: importItemsSignalrBaseConfig.hubName,
      };

      // Act
      actions$.next(ImportItemsActions.fileImportCancelled());

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });

    it('fileImportCancelled should dispatch a clear selected file action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, { id, file, progressValue: 0 });
      const emits = [];
      subject.fileImportCancelled$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.fileImportCancelled());

      // Assert
      expect(emits[1]).toEqual(ImportItemsActions.clearSelectedFile());
    });

    it('fileImportCancelled should not dispatch an action when selected file is undefined', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, undefined);
      const emits = [];
      subject.fileImportCancelled$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.fileImportCancelled());

      // Assert
      expect(emits[0]).toEqual({ type: 'NO_ACTION' });
    });
  });
});

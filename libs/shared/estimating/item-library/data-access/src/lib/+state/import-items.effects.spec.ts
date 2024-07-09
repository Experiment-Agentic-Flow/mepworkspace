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
import { BlockBlobClient } from '@azure/storage-blob';
import { cold } from 'jest-marbles';

describe('ImportItemsEffects', () => {
  let actions$: ReplaySubject<any>;

  const importItemsSignalrBaseConfig = { hubName: 'importItems', url: 'test_url' };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const importItemsService = MockService(ImportItemsService, {
      startImport() {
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

  describe('createImportSignalRHub$', () => {
    it('should dispatch a createSignalRHub action when startImport action is recieved', () => {
      jest.spyOn(ngrxSignalr, 'createSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const emits = [];
      const id = 'id';
      const file = new File([''], 'filename');
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });
      subject.createImportSignalRHub$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${id}`,
        hubName: importItemsSignalrBaseConfig.hubName,
        automaticReconnect: true,
      };

      // Act
      actions$.next(ImportItemsActions.startImport({ file }));

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('listenToImportEvents$', () => {
    [
      {
        importStatus: undefined,
        action: { type: 'NO_ACTION' },
      },
      {
        importStatus: ImportItemsStatus.awaitingFileUpload,
        action: ImportItemsActions.awaitingFileUpload(),
      },
      {
        importStatus: ImportItemsStatus.fileUploadCompleted,
        action: ImportItemsActions.fileUploadCompleted(),
      },
      {
        importStatus: ImportItemsStatus.fileExtractionInProgress,
        action: ImportItemsActions.fileExtractionInProgress(),
      },
      {
        importStatus: ImportItemsStatus.collectionExtracted,
        action: ImportItemsActions.collectionExtracted(),
      },
      {
        importStatus: ImportItemsStatus.fileExtractionCompleted,
        action: ImportItemsActions.fileExtractionCompleted(),
      },
    ].forEach((input) => {
      it(`should start hub, handle status updated event for ${input.importStatus}`, () => {
        const hub = {
          hubName: importItemsSignalrBaseConfig.hubName,
          url: importItemsSignalrBaseConfig.url,
        };
        const signalRHub: any = {
          on: jest.fn(),
        };
        signalRHub.on.mockImplementation((eventName) => {
          if (eventName === 'statusUpdated') {
            return of(input.importStatus);
          }
          return EMPTY;
        });
        const switchMapHubToActionSpyOn = jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
        const subject = TestBed.inject(ImportItemsEffects);
        subject.listenToImportEvents$.subscribe();

        actions$.next(ngrxSignalr.signalrHubUnstarted(hub));
        const emits = [];
        switchMapHubToActionSpyOn.mock.calls[0]
          [0]({ hub: signalRHub } as any)
          .subscribe((response) => emits.push(response));

        expect(emits[0]).toEqual(input.action);
      });
    });
  });

  describe('importSignalRHubConnected$', () => {
    it('should dispatch a hub connected action when a connection to the import signalr hub is made', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id: 'id',
        file: new File([''], 'filename'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });

      const emits = [];
      subject.importSignalRHubConnected$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        signalrConnected({
          url: `${importItemsSignalrBaseConfig.url}?groupId=id`,
        } as any)
      );

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.importSignalRHubConnected());
    });
  });

  describe('importStarted$', () => {
    it('should start file import and return no action', () => {
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'startImport').mockReturnValue(of('url'));

      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });

      const emits = [];
      subject.importStarted$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.importSignalRHubConnected());

      // Assert
      expect(importItemsService.startImport).toHaveBeenCalledWith(id);
      expect(emits[0]).toEqual(ImportItemsActions.uploadFile({ url: 'url' }));
    });
  });

  describe('fileUploading$', () => {
    it('should start upload file to azure blob storage and return no action', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });

      const blockBlobClient = {
        uploadData: jest.fn().mockImplementation((_, options) => {
          options.onProgress({ loadedBytes: 10 * 1024 * 1024 });
        }),
      };
      (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

      actions$ = cold('-a', { a: ImportItemsActions.uploadFile({ url: 'url' }) }) as any;

      subject.fileUploading$.subscribe(() => {
        expect(blockBlobClient.uploadData).toHaveBeenCalled();
        expect(store.dispatch).toHaveBeenCalledWith(
          ImportItemsActions.fileUploadProgressChanged({
            loadedBytes: 10 * 1024 * 1024,
            bytesTotal: file.size,
          })
        );
      });
    });
  });

  describe('fileUploadCancelled$', () => {
    it('fileUploadCancelled should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const id = 'id';
      const file = new File([''], 'filename');
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });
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
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });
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
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });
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
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, {
        id,
        file,
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
      });
      const emits = [];
      subject.fileImportCancelled$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.fileImportCancelled());

      // Assert
      expect(emits[1]).toEqual(ImportItemsActions.clearSelectedFile());
    });
  });
});

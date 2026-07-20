import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, ReplaySubject, Subject, of, throwError } from 'rxjs';
import * as ImportItemsActions from './import-items.actions';
import { signalrConnected, signalrError, signalrReconnecting } from 'ngrx-signalr-core';
import { ImportItemsService } from '../service/import-items.service';
import { IMPORT_ITEMS_SIGNALR_BASE_CONFIG } from '@hcworkspace/shared/estimating/content/item-library/tokens';
import { ImportItemsEffects, ngrxSignalr } from './import-items.effects';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsStatus } from '../models/import-items-status.enum';
import { BlockBlobClient } from '@azure/storage-blob';
import { UploadFile } from '../models/upload-file.model';
import { delay } from 'rxjs/operators';
import { error } from 'console';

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

  const createSelectedFile = (partialFile: Partial<UploadFile> = {}) => {
    return {
      file: new File([''], 'filename'),
      id: 'id-1',
      progressValue: 0,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
      importStatus: undefined,
      hasError: false,
      ...partialFile,
    };
  };

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('createSignalRHubOnImportStarted$', () => {
    const selectedFile = createSelectedFile();
    [ImportItemsActions.startImport({ file: selectedFile.file }), ImportItemsActions.retryImport].forEach(
      (testAction) => {
        it('should dispatch a createSignalRHub action when startImport action is received', () => {
          jest.spyOn(ngrxSignalr, 'createSignalRHub');
          const subject = TestBed.inject(ImportItemsEffects);
          const emits = [];
          const store = TestBed.inject(MockStore);

          store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
          store.overrideSelector(ImportItemsSelectors.getColumnMappings, {});
          subject.createSignalRHubOnImportStarted$.subscribe((result) => emits.push(result));

          const expectedHubConnection = {
            url: `${importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
            hubName: importItemsSignalrBaseConfig.hubName,
            automaticReconnect: true,
          };

          // Act
          actions$.next(testAction);

          // Assert
          expect(emits[0]).toEqual(ngrxSignalr.createSignalRHub(expectedHubConnection));
        });
      }
    );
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
        importStatus: ImportItemsStatus.collectionExtractionInProgress,
        action: ImportItemsActions.collectionExtractionInProgress({ estimatedTimeRemaining: 100, progressValue: 10 }),
      },
      {
        importStatus: ImportItemsStatus.fileExtractionCompleted,
        action: ImportItemsActions.fileExtractionCompleted(),
      },
      {
        importStatus: ImportItemsStatus.fileExtractionFailed,
        action: ImportItemsActions.fileExtractionFailed(),
      },
      {
        importStatus: ImportItemsStatus.dataStagingInProgress,
        action: ImportItemsActions.dataStagingInProgress({ estimatedTimeRemaining: 100, progressValue: 10 }),
      },
      {
        importStatus: ImportItemsStatus.dataStagingFailed,
        action: ImportItemsActions.dataStagingFailed(),
      },
      {
        importStatus: ImportItemsStatus.dataStaged,
        action: ImportItemsActions.dataStaged(),
      },
      {
        importStatus: ImportItemsStatus.confirmingImport,
        action: ImportItemsActions.confirmingImport(),
      },
      {
        importStatus: ImportItemsStatus.importSuccess,
        action: ImportItemsActions.importCompletedSuccess(),
      },
      {
        importStatus: ImportItemsStatus.confirmingImportFailed,
        action: ImportItemsActions.confirmingImportFailed(),
      },
      {
        importStatus: ImportItemsStatus.dataAlreadyExtracted,
        action: ImportItemsActions.dataAlreadyExtracted(),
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
            return of({ status: input.importStatus, estimatedTimeRemaining: 100, progressValue: 10 });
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

    it(`should gracefully handle hub errors`, () => {
      const hub = {
        hubName: importItemsSignalrBaseConfig.hubName,
        url: importItemsSignalrBaseConfig.url,
      };
      const signalRHub: any = {
        on: jest.fn(),
      };
      signalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'statusUpdated') {
          return throwError(() => new error('error'));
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

      expect(emits[0]).toEqual({ type: 'NO_ACTION' });
    });
  });

  describe('importSignalRHubConnected$', () => {
    it('should dispatch a hub connected action when a connection to the import signalr hub is made', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const emits = [];
      subject.importSignalRHubConnected$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        signalrConnected({
          url: `${importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
        } as any)
      );

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.importSignalRHubConnected());
    });
  });

  describe('hubConnectionLost$', () => {
    [signalrReconnecting].forEach((testAction) => {
      it('should dispatch a hub connection lost action when connection to the import signalr hub is lost', () => {
        const subject = TestBed.inject(ImportItemsEffects);
        const store = TestBed.inject(MockStore);
        const selectedFile = createSelectedFile();
        store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

        const emits = [];
        subject.hubConnectionLost$.subscribe((result) => emits.push(result));

        const props = { hubName: importItemsSignalrBaseConfig.hubName } as any;
        // Act
        actions$.next(testAction(props));

        // Assert
        expect(emits[0]).toEqual(ImportItemsActions.importHubConnectionLost());
      });
    });

    it('should NOT dispatch a hub connection lost action when connection to the other signalr hub is lost', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const emits = [];
      subject.hubConnectionLost$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(
        signalrError({
          hubName: 'other hub',
        } as any)
      );

      // Assert
      expect(emits.length).toEqual(0);
    });
  });

  describe('startImport$', () => {
    [ImportItemsActions.importSignalRHubConnected()].forEach((testTriggerAction) => {
      it('should start file import and return no action', () => {
        const importItemsService = TestBed.inject(ImportItemsService);
        jest.spyOn(importItemsService, 'startImport').mockReturnValue(of({ fileUploadUrl: 'url' }));

        const subject = TestBed.inject(ImportItemsEffects);
        const store = TestBed.inject(MockStore);
        const selectedFile = createSelectedFile();
        store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
        store.overrideSelector(ImportItemsSelectors.getColumnMappings, {});

        const emits = [];
        subject.startImport$.subscribe((result) => emits.push(result));

        // Act
        actions$.next(testTriggerAction);

        // Assert
        expect(importItemsService.startImport).toHaveBeenCalledWith(selectedFile.id, {});
        expect(emits[0]).toEqual(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
      });

      it('should return a failure action when an error occurs while starting the import', () => {
        const importItemsService = TestBed.inject(ImportItemsService);
        jest.spyOn(importItemsService, 'startImport').mockImplementation(() => {
          return throwError(() => new Error('error message'));
        });

        const subject = TestBed.inject(ImportItemsEffects);
        const store = TestBed.inject(MockStore);
        const selectedFile = createSelectedFile();
        store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
        store.overrideSelector(ImportItemsSelectors.getColumnMappings, {});

        const emits = [];
        subject.startImport$.subscribe((result) => emits.push(result));

        // Act
        actions$.next(testTriggerAction);

        // Assert
        expect(emits[0]).toEqual(ImportItemsActions.startImportFailed());
      });

      it('should return a failure action when starting the import times out', fakeAsync(() => {
        const timeoutInMillis = 30000;

        const importItemsService = TestBed.inject(ImportItemsService);
        jest.spyOn(importItemsService, 'startImport').mockImplementation(() => {
          return of({ fileUploadUrl: '' }).pipe(delay(timeoutInMillis + 1));
        });

        const subject = TestBed.inject(ImportItemsEffects);
        const store = TestBed.inject(MockStore);
        const selectedFile = createSelectedFile();
        store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
        store.overrideSelector(ImportItemsSelectors.getColumnMappings, {});

        const emits = [];
        subject.startImport$.subscribe((result) => emits.push(result));

        // Act
        actions$.next(testTriggerAction);
        tick(timeoutInMillis);

        // Assert
        expect(emits[0]).toEqual(ImportItemsActions.startImportFailed());
      }));
    });
  });

  describe('uploadFileWithProgress$', () => {
    it('should start upload file to azure blob storage and emit progress change action', fakeAsync(() => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const blockBlobClient = {
        uploadData: jest.fn().mockImplementation((_, options) => {
          return new Promise<void>((resolve) => {
            options.onProgress({ loadedBytes: 10 * 1024 * 1024 });
          });
        }),
      };
      (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

      const emits = [];
      subject.uploadFileWithProgress$.subscribe((action) => emits.push(action));

      actions$.next(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
      tick(100);

      expect(blockBlobClient.uploadData).toHaveBeenCalled();
      expect(emits[0]).toEqual(
        ImportItemsActions.fileUploadProgressChanged({
          loadedBytes: 10 * 1024 * 1024,
          bytesTotal: selectedFile.file.size,
        })
      );
    }));

    it('should set metadata containing file name and content type when uploading a csv file to azure blob storage', fakeAsync(() => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      selectedFile.file = new File([''], 'filename.csv', { type: 'text/csv' });
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const blockBlobClient = {
        uploadData: jest.fn().mockImplementation((_, options) => {
          return new Promise<void>((resolve) => {
            resolve();
          });
        }),
      };
      (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

      const emits = [];
      subject.uploadFileWithProgress$.subscribe((action) => emits.push(action));
      actions$.next(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
      tick(100);

      expect(blockBlobClient.uploadData).toHaveBeenCalledWith(
        selectedFile.file,
        expect.objectContaining({
          metadata: {
            source: 'Csv',
            database: 'filename',
          },
        })
      );
    }));

    it('should set metadata as empty when uploading a non-csv file to azure blob storage', fakeAsync(() => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const blockBlobClient = {
        uploadData: jest.fn().mockImplementation((_, options) => {
          return new Promise<void>((resolve) => {
            resolve();
          });
        }),
      };
      (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

      const emits = [];
      subject.uploadFileWithProgress$.subscribe((action) => emits.push(action));
      actions$.next(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
      tick(100);

      expect(blockBlobClient.uploadData).toHaveBeenCalledWith(
        selectedFile.file,
        expect.objectContaining({
          metadata: {},
        })
      );
    }));

    it('should emit a upload success action when the upload completes', fakeAsync(() => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const blockBlobClient = {
        uploadData: jest.fn().mockImplementation((_, options) => {
          return new Promise<void>((resolve) => {
            resolve();
          });
        }),
      };
      (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

      const emits = [];
      subject.uploadFileWithProgress$.subscribe((action) => emits.push(action));

      actions$.next(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
      tick(100);

      expect(emits[0]).toEqual(ImportItemsActions.fileUploadSuccess());
    }));

    it('should emit a upload failure action when the upload errors', fakeAsync(() => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const blockBlobClient = {
        uploadData: jest.fn().mockImplementation((_, options) => {
          return new Promise<void>((resolve, reject) => {
            reject();
          });
        }),
      };
      (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

      const emits = [];
      subject.uploadFileWithProgress$.subscribe((action) => emits.push(action));

      actions$.next(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
      tick(100);

      expect(emits[0]).toEqual(ImportItemsActions.fileUploadFailed());
    }));

    [ImportItemsActions.importCancelRequested, ImportItemsActions.fileUploadCancelled].forEach((cancelAction) => {
      it(`should abort the upload when the import is cancelled by ${cancelAction.type}`, fakeAsync(() => {
        const cancelAfterMs = 100;
        const subject = TestBed.inject(ImportItemsEffects);
        const store = TestBed.inject(MockStore);
        const selectedFile = createSelectedFile();
        const mockAbort = jest.spyOn(AbortController.prototype, 'abort');
        let blobUploadOptions = null;

        store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

        const blockBlobClient = {
          uploadData: jest.fn().mockImplementation((_, options) => {
            return new Promise<void>((resolve, reject) => {
              blobUploadOptions = options;
              setTimeout(() => {
                resolve();
              }, cancelAfterMs + 1); // resolve just after cancellation
            });
          }),
        };
        (BlockBlobClient as jest.Mock).mockImplementation(() => blockBlobClient);

        const emits = [];
        subject.uploadFileWithProgress$.subscribe((action) => emits.push(action));

        actions$.next(ImportItemsActions.startImportSuccess({ fileUploadUrl: 'url' }));
        tick(cancelAfterMs);

        // Act
        actions$.next(cancelAction());
        tick(1);

        expect(emits.length).toEqual(0);
        expect(mockAbort).toHaveBeenCalled();
        expect(blobUploadOptions.abortSignal).toBeDefined();
      }));

      jest.resetAllMocks();
    });
  });

  describe('stopSignalRHubOnFileUploadCancelled$', () => {
    it('fileUploadCancelled should dispatch a stopSignalRHub action', () => {
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.stopSignalRHubOnFileUploadCancelled$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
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

      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.stopSignalRHubOnFileUploadCancelled$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.fileUploadCancelled());

      // Assert
      expect(emits[1]).toEqual(ImportItemsActions.clearSelectedFile());
    });
  });

  describe('stopSignalRHubOnFileImportCancelled$', () => {
    [ImportItemsActions.importCancelSuccess, ImportItemsActions.importCancelFailed].forEach((testAction) => {
      it(`should dispatch a stopSignalRHub action after ${testAction.type}`, () => {
        jest.spyOn(ngrxSignalr, 'stopSignalRHub');
        const subject = TestBed.inject(ImportItemsEffects);
        const emits = [];
        subject.stopSignalRHubOnFileImportCancelled$.subscribe((result) => emits.push(result));

        const requestId = 'requestId';
        const expectedHubConnection = {
          url: `${importItemsSignalrBaseConfig.url}?groupId=${requestId}`,
          hubName: importItemsSignalrBaseConfig.hubName,
        };

        // Act
        actions$.next(testAction({ importRequestId: requestId }));

        // Assert
        expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
      });

      it('should dispatch a clear selected file action after ${testAction.type}', () => {
        const subject = TestBed.inject(ImportItemsEffects);
        const emits = [];
        subject.stopSignalRHubOnFileImportCancelled$.subscribe((result) => emits.push(result));

        // Act
        actions$.next(testAction({ importRequestId: 'requestId' }));

        // Assert
        expect(emits[1]).toEqual(ImportItemsActions.clearSelectedFile());
      });
    });
  });

  describe('confirmImport$', () => {
    it('confirmImport should confirm import and receive success response', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'confirmImport').mockReturnValue(of({}));

      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.confirmImport$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.confirmImport());

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.confirmImportSuccess());
    });

    it('confirmImport should fail request when request exceeds timelimit', fakeAsync(() => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const importItemsService = TestBed.inject(ImportItemsService);
      const confirmImportReturn = new Subject();
      jest.spyOn(importItemsService, 'confirmImport').mockReturnValue(confirmImportReturn.asObservable());

      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.confirmImport$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.confirmImport());
      tick(70000);
      confirmImportReturn.next({});

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.confirmImportFailed());
    }));
  });

  describe('cancelImport$', () => {
    it('should NOT make request to cancel import when no file has been selected and dispatch success', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'cancelImport');

      const selectedFile = { importStatus: ImportItemsStatus.awaitingFileUpload } as any;
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.cancelImport$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.importCancelRequested());

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.importCancelSuccess({ importRequestId: selectedFile.id }));
      expect(importItemsService.cancelImport).not.toHaveBeenCalled();
    });

    it('should make request to cancel import with requestId and dispatch success', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'cancelImport').mockReturnValue(of({}));

      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.cancelImport$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.importCancelRequested());

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.importCancelSuccess({ importRequestId: selectedFile.id }));
      expect(importItemsService.cancelImport).toHaveBeenCalledWith(selectedFile.id);
    });

    it('should make request to cancel import and dispatch failure', () => {
      const subject = TestBed.inject(ImportItemsEffects);
      const store = TestBed.inject(MockStore);
      const importItemsService = TestBed.inject(ImportItemsService);
      jest.spyOn(importItemsService, 'cancelImport').mockReturnValue(throwError(() => new Error('error message')));

      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);
      const emits = [];
      subject.cancelImport$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.importCancelRequested());

      // Assert
      expect(emits[0]).toEqual(ImportItemsActions.importCancelFailed({ importRequestId: selectedFile.id }));
    });
  });

  describe('stopSignalRHubOnFileImportCompleted$', () => {
    it(`should dispatch a stopSignalRHub action`, () => {
      const requestId = 'requestId';
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      selectedFile.id = requestId;
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      jest.spyOn(ngrxSignalr, 'stopSignalRHub');
      const subject = TestBed.inject(ImportItemsEffects);

      const emits = [];
      subject.stopSignalRHubOnFileImportCompleted$.subscribe((result) => emits.push(result));

      const expectedHubConnection = {
        url: `${importItemsSignalrBaseConfig.url}?groupId=${requestId}`,
        hubName: importItemsSignalrBaseConfig.hubName,
      };

      // Act
      actions$.next(ImportItemsActions.importCompletedSuccess());

      // Assert
      expect(emits[0]).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });

    it('should dispatch a clear selected file action', () => {
      const store = TestBed.inject(MockStore);
      const selectedFile = createSelectedFile();
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const subject = TestBed.inject(ImportItemsEffects);
      const emits = [];
      subject.stopSignalRHubOnFileImportCompleted$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(ImportItemsActions.importCompletedSuccess());

      // Assert
      expect(emits[1]).toEqual(ImportItemsActions.clearSelectedFile());
    });
  });
});

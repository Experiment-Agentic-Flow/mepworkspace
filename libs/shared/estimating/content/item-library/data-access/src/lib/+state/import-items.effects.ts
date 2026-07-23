import { Inject, Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import {
  switchMap,
  of,
  filter,
  map,
  merge,
  withLatestFrom,
  catchError,
  timeout,
  Observable,
  debounceTime,
  takeUntil,
} from 'rxjs';
import { Store } from '@ngrx/store';
import {
  HubAction,
  switchMapHubToAction,
  signalrHubUnstarted,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrConnected,
  signalrError,
  signalrReconnecting,
} from 'ngrx-signalr-core';

import { IMPORT_ITEMS_SIGNALR_BASE_CONFIG } from '@hcworkspace/shared/estimating/content/item-library/tokens';

import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsStatus } from '../models/import-items-status.enum';
import { ImportItemsService } from '../service/import-items.service';
import { BlockBlobClient } from '@azure/storage-blob';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrError,
  signalrReconnecting,
};

@Injectable()
export class ImportItemsEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private store: Store,
    @Inject(IMPORT_ITEMS_SIGNALR_BASE_CONFIG) private importItemsSignalrBaseConfig: any,
    private importItemsService: ImportItemsService
  ) {}

  cancelImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.importCancelRequested),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([_, selectedFile]) => {
        if (selectedFile.id) {
          return this.importItemsService.cancelImport(selectedFile.id).pipe(
            map((_) => {
              return ImportItemsActions.importCancelSuccess({ importRequestId: selectedFile.id });
            }),
            catchError(() => {
              return of(ImportItemsActions.importCancelFailed({ importRequestId: selectedFile.id }));
            })
          );
        } else {
          return of(ImportItemsActions.importCancelSuccess({}));
        }
      })
    )
  );

  hubConnectionLost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signalrReconnecting),
      filter((action) => {
        return action.hubName === this.importItemsSignalrBaseConfig.hubName;
      }),
      map((_) => {
        return ImportItemsActions.importHubConnectionLost();
      })
    )
  );

  createSignalRHubOnImportStarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.startImport, ImportItemsActions.retryImport),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      map(([_, selectedFile]) => {
        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`, // scope updates for the selected file
          hubName: this.importItemsSignalrBaseConfig.hubName,
          automaticReconnect: true,
        };
        return ngrxSignalr.createSignalRHub(hub);
      })
    )
  );

  listenToImportEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.importItemsSignalrBaseConfig.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onStatusUpdated$ = hub.on('statusUpdated').pipe(
          map((importStatus: any) => {
            switch (importStatus.status) {
              case ImportItemsStatus.awaitingFileUpload:
                return ImportItemsActions.awaitingFileUpload();
              case ImportItemsStatus.fileUploadCompleted:
                return ImportItemsActions.fileUploadCompleted();
              case ImportItemsStatus.fileExtractionInProgress:
                return ImportItemsActions.fileExtractionInProgress();
              case ImportItemsStatus.collectionExtractionInProgress:
                return ImportItemsActions.collectionExtractionInProgress({
                  estimatedTimeRemaining: importStatus?.estimatedTimeRemaining,
                  progressValue: importStatus?.progressValue,
                });
              case ImportItemsStatus.fileExtractionCompleted:
                return ImportItemsActions.fileExtractionCompleted();
              case ImportItemsStatus.fileExtractionFailed:
                return ImportItemsActions.fileExtractionFailed();
              case ImportItemsStatus.dataStagingInProgress:
                return ImportItemsActions.dataStagingInProgress({
                  estimatedTimeRemaining: importStatus?.estimatedTimeRemaining,
                  progressValue: importStatus?.progressValue,
                });
              case ImportItemsStatus.dataStagingFailed:
                return ImportItemsActions.dataStagingFailed();
              case ImportItemsStatus.dataStaged:
                return ImportItemsActions.dataStaged();
              case ImportItemsStatus.confirmingImport:
                return ImportItemsActions.confirmingImport();
              case ImportItemsStatus.confirmingImportFailed:
                return ImportItemsActions.confirmingImportFailed();
              case ImportItemsStatus.importSuccess:
                return ImportItemsActions.importCompletedSuccess();
              case ImportItemsStatus.dataAlreadyExtracted:
                return ImportItemsActions.dataAlreadyExtracted();
              default:
                return { type: 'NO_ACTION' };
            }
          }),
          catchError(() => {
            // Handle failure to start hub before stop was called
            return of({ type: 'NO_ACTION' });
          })
        );

        return merge(onStatusUpdated$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  importSignalRHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrConnected),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      filter(([action, selectedFile]) => {
        return !!selectedFile && action.url === `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`;
      }),
      map(() => ImportItemsActions.importSignalRHubConnected())
    )
  );

  startImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.importSignalRHubConnected), // Need to revisit this coupling on hub connected and starting the import
      withLatestFrom(
        this.store.select(ImportItemsSelectors.getSelectedFile),
        this.store.select(ImportItemsSelectors.getColumnMappings)
      ),
      filter(([action, file]) => !!file && file.importStatus !== ImportItemsStatus.importCancelling),
      switchMap(([_, selectedFile, columnMappings]) => {
        const timeoutInMillis = 30000;
        return this.importItemsService.startImport(selectedFile.id, columnMappings).pipe(
          timeout(timeoutInMillis),
          map((response) => {
            return ImportItemsActions.startImportSuccess({ fileUploadUrl: response.fileUploadUrl });
          }),
          catchError(() => {
            return of(ImportItemsActions.startImportFailed());
          }),
          takeUntil(this.actions$.pipe(ofType(ImportItemsActions.importCancelRequested)))
        );
      })
    )
  );

  confirmImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.confirmImport),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([_, selectedFile]) => {
        const timeoutInMillis = 60000;
        return this.importItemsService.confirmImport(selectedFile.id).pipe(
          timeout(timeoutInMillis),
          map(() => {
            return ImportItemsActions.confirmImportSuccess();
          }),
          catchError(() => {
            return of(ImportItemsActions.confirmImportFailed());
          })
        );
      })
    )
  );

  uploadFileWithProgress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.startImportSuccess),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      filter(([action, selectedFile]) => !!selectedFile), // Filtering to deal with scenario where user cancels immediately after starting the import
      switchMap(([action, selectedFile]) => {
        return this.createUploadObservable(action.fileUploadUrl, selectedFile.file).pipe(
          map((event) => {
            if (event.success) {
              // Disptaching success action for traceability over function
              return ImportItemsActions.fileUploadSuccess();
            }
            return ImportItemsActions.fileUploadProgressChanged({
              loadedBytes: event.loadedBytes,
              bytesTotal: event.totalBytes,
            });
          }),
          catchError((_) => {
            return of(ImportItemsActions.fileUploadFailed());
          }),
          takeUntil(
            // terminate stream on cancel action receieved, which in turn unsubscribes and causes abort.
            this.actions$.pipe(ofType(ImportItemsActions.importCancelRequested, ImportItemsActions.fileUploadCancelled))
          )
        );
      })
    )
  );

  stopSignalRHubOnFileUploadCancelled$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.fileUploadCancelled),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([_, selectedFile]) => {
        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
          hubName: this.importItemsSignalrBaseConfig.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub), ImportItemsActions.clearSelectedFile());
      })
    )
  );

  stopSignalRHubOnFileImportCancelled$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.importCancelSuccess, ImportItemsActions.importCancelFailed),
      switchMap((action) => {
        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${action.importRequestId}`,
          hubName: this.importItemsSignalrBaseConfig.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub), ImportItemsActions.clearSelectedFile());
      })
    )
  );

  stopSignalRHubOnFileImportCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.importCompletedSuccess),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([action, file]) => {
        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${file.id}`,
          hubName: this.importItemsSignalrBaseConfig.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub), ImportItemsActions.clearSelectedFile());
      })
    )
  );

  createUploadObservable(uploadUrl: string, file: File): Observable<any> {
    const upload$ = new Observable((observer) => {
      const abortController = new AbortController();
      const { signal } = abortController;
      const blobClient = new BlockBlobClient(uploadUrl);
      blobClient
        .uploadData(file, {
          maxSingleShotSize: 2 * 1024 * 1024, // 2MB
          blockSize: 2 * 1024 * 1024, // 2MB
          onProgress: (progress) => {
            observer.next({
              loadedBytes: progress.loadedBytes,
              totalBytes: file.size,
            });
          },
          abortSignal: signal,
          metadata: {
            ...(file.name.toLowerCase().endsWith('.csv')
              ? {
                  source: 'Csv',
                  database: file.name.slice(0, file.name.lastIndexOf('.')),
                }
              : {}),
          },
        })
        .then(() => {
          observer.next({ success: true });
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
        });

      return () => {
        abortController.abort(); // Called when the Observable is unsubscribed
      };
    });

    // Azure client will notify a progress change when a failure occurs
    // This progress change event misleadingly shows the loaded bytes to be equal to total bytes
    // Added a debouce as we're only interested in the failure itself i.e. the most recent emission of the two
    return upload$.pipe(debounceTime(100));
  }
}

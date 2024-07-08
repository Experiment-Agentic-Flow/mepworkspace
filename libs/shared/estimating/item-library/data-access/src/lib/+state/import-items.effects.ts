import { Inject, Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, of, filter, map, merge, withLatestFrom, tap } from 'rxjs';
import { Store } from '@ngrx/store';
import {
  HubAction,
  switchMapHubToAction,
  signalrHubUnstarted,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrConnected,
} from 'ngrx-signalr-core';

import { IMPORT_ITEMS_SIGNALR_BASE_CONFIG } from '@hcworkspace/shared/estimating/item-library/tokens';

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

  createImportSignalRHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.startImport),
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
          map((status) => {
            switch (status) {
              case ImportItemsStatus.awaitingFileUpload:
                return ImportItemsActions.awaitingFileUpload();
              case ImportItemsStatus.fileUploadCompleted:
                return ImportItemsActions.fileUploadCompleted();
              case ImportItemsStatus.fileExtractionInProgress:
                return ImportItemsActions.fileExtractionInProgress();
              case ImportItemsStatus.collectionExtracted:
                return ImportItemsActions.collectionExtracted();
              case ImportItemsStatus.fileExtractionCompleted:
                return ImportItemsActions.fileExtractionCompleted();
              default:
                return { type: 'NO_ACTION' };
            }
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

  importStarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.importSignalRHubConnected), // Need to revisit this coupling on hub connected and starting the import
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([_, selectedFile]) => {
        return this.importItemsService.startImport(selectedFile.id).pipe(
          map((url) => {
            return ImportItemsActions.uploadFile({ url });
          })
        );
      })
    )
  );

  fileUploading$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ImportItemsActions.uploadFile),
        withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
        tap(([action, selectedFile]) => {
          const blobClient = new BlockBlobClient(action.url);
          blobClient.uploadData(selectedFile.file, {
            maxSingleShotSize: 10 * 1024 * 1024, // 10MB
            blockSize: 4 * 1024 * 1024, // 4MB
            onProgress: (progress) => {
              this.store.dispatch(
                ImportItemsActions.fileUploadProgressChanged({
                  loadedBytes: progress.loadedBytes,
                  bytesTotal: selectedFile.file.size,
                })
              );
            },
          });
        })
      ),
    { dispatch: false }
  );

  fileUploadCancelled$ = createEffect(() =>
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

  fileImportCancelled$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.fileImportCancelled),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      filter(([_, selectedFile]) => !!selectedFile),
      switchMap(([_, selectedFile]) => {
        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
          hubName: this.importItemsSignalrBaseConfig.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub), ImportItemsActions.clearSelectedFile());
      })
    )
  );
}

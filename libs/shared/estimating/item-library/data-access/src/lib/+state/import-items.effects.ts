import { Inject, Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, of, filter, map, merge, withLatestFrom, takeUntil } from 'rxjs';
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

  uploadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.uploadFile),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([_, selectedFile]) => {
        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
          hubName: this.importItemsSignalrBaseConfig.hubName,
          automaticReconnect: true,
        };
        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  listenToImportItemsEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.importItemsSignalrBaseConfig.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onUploadFileInProgress$ = hub.on(ImportItemsStatus.fileUploadInProgress).pipe(
          map((progressValue: string) => {
            return ImportItemsActions.fileUploadInProgress({ progressValue });
          })
        );

        const onUploadFileCompleted$ = hub.on(ImportItemsStatus.fileUploadCompleted).pipe(
          map(() => {
            return ImportItemsActions.fileUploadCompleted();
          })
        );

        return merge(onUploadFileInProgress$, onUploadFileCompleted$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  importItemsSignalRHubStarted$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrConnected),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      filter(([action, selectedFile]) => {
        return !!selectedFile && action.url === `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`;
      }),
      map(() => ImportItemsActions.fileUploadStarted())
    )
  );

  fileUploadStarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ImportItemsActions.fileUploadStarted),
      withLatestFrom(this.store.select(ImportItemsSelectors.getSelectedFile)),
      switchMap(([_, selectedFile]) => {
        return this.importItemsService
          .uploadFile(selectedFile.id, selectedFile.file)
          .pipe(map(() => ({ type: 'NO_ACTION' })));
      })
    )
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
      switchMap(([_, selectedFile]) => {
        if (!selectedFile) {
          return of({ type: 'NO_ACTION' });
        }

        const hub = {
          url: `${this.importItemsSignalrBaseConfig.url}?groupId=${selectedFile.id}`,
          hubName: this.importItemsSignalrBaseConfig.hubName,
        };
        return of(ngrxSignalr.stopSignalRHub(hub), ImportItemsActions.clearSelectedFile());
      })
    )
  );
}

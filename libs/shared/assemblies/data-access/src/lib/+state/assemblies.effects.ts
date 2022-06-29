import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';
import { of } from 'rxjs';

import * as AssembliesActions from './assemblies.actions';

@Injectable()
export class AssembliesEffects {
  init$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.setAssetManager),
        switchMap((action) => {
          return this.assetManagerService.configAuth(action.accessToken, action.idToken)
            .pipe(
              map(isConfigured => {
                return AssembliesActions.setAssetManagerSuccess({ isConfigured });
              })
            );
        })
      )
  );

  loadFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadFolders),
      switchMap((action) => this.assembliesService.getFoldersByParentId(action.parentFolderId).pipe(
        map((folders) => {
          return AssembliesActions.loadFoldersSuccess({ folders: folders });
        }),
        catchError((error) => {
          this.toastService.error(error.message);
          return of(AssembliesActions.loadFoldersFailure({ error }));
        })
      ))
    )
  )

  createFolder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createFolder),
      exhaustMap(action => {
        return this.assembliesService.addNewFolder(action.newFolderName, action.parentFolderId).pipe(
          map((newFolder) => {
            this.toastService.success(this.translocoService.translate('assemblies.manageFolder.createNewFolderSuccess'));
            return AssembliesActions.createFolderSuccess({ newFolder: newFolder, addToState: action.addToState });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.createFolderFailure({ error }));
          })
        )
      })
    )
  )

  createFolderStructure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createFolderStructure),
        switchMap((_) => {
          return this.assembliesService.createFolderStructure().pipe(
            map(() => AssembliesActions.createFolderStructureSuccess())
          );
        })
      )
  );


  loadAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItems),
      switchMap((action) => this.assembliesService.getAssemblyItems().pipe(
        map((assemblyItems) => {
          return AssembliesActions.loadAssemblyItemsSuccess({ items: assemblyItems });
        }),
        catchError((error) => {
          this.toastService.error(error.message);
          return of(AssembliesActions.loadAssemblyItemsFailure({ error }));
        })
      ))
    )
  );

  constructor(
    private readonly actions$: Actions,
    private assetManagerService: AssetManagerService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
  ) { }
}

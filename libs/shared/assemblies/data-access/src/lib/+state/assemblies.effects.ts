import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';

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

  constructor(
    private readonly actions$: Actions,
    private assetManagerService: AssetManagerService,
    private assembliesService: AssembliesService
  ) { }
}

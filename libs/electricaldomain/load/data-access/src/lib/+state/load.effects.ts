import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';

import { of } from 'rxjs';
import * as LoadActions from './load.actions';
import * as LoadFeature from './load.reducer';

import { LoadService } from '../services/load.services';
import { LoadEntity } from './load.models';
import { ApplyResponse, RegulatoryAuthority } from '../../../../../common/data-access/src/lib/common.models';
import { LoadFacade } from './load.facade';

@Injectable()
export class LoadEffects {
  private actions$ = inject(Actions);
  private loadService$ = inject(LoadService);
  private loadFacade$ = inject(LoadFacade);

  getLoadOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.getLoadOptions),
      switchMap(
        action => {
          return this.loadService$.getLoadOptions(action.projectId, action.loadId).pipe(
            map(
              (response: LoadEntity) => {
                return LoadActions.getLoadOptionsSuccess({
                  projectId: action.projectId, loadId: action.loadId, load: response
                });
              }
            ),
            catchError((error) => {
              console.error('Error', error);
              return of(LoadActions.getLoadOptionsFailure({ error }));
            })
          )
        }
      ))
  );

  updateLoad$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.updateLoad),
      switchMap((action) => {
        return this.loadService$.updateLoad(action.projectId, action.loadId, action.viewLoad).pipe(
          map(
            (response: ApplyResponse) => LoadActions.updateLoadSuccess({ applyResponse: response })
          ),
          catchError((error) => {
            console.log(error);
            return of(LoadActions.updateLoadFailure({ error }));
          })
        );
      })
    )
  );
}

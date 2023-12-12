import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';

import { of } from 'rxjs';
import * as LoadActions from './load.actions';

import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { LoadService } from '../services/load.services';
import { LoadFacade } from './load.facade';
import { LoadEntity } from './load.models';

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

  getLoadOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.updateLoadOptions),
      switchMap(
        action => {
          return this.loadService$.getLoadOptionsWithCurrentState(action.projectId, action.loadId, action.load).pipe(
            map(
              (response: LoadEntity) => LoadActions.updateLoadOptionsSuccess({ load: response })
            ),
            catchError((error) => {
              console.log(error);
              return of(LoadActions.updateLoadOptionsFailure({ error }));
            }
            )
          )
        }
      )
    )
  );

  applyLoadChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.applyLoadChanges),
      switchMap(
        action => {
          return this.loadService$.applyLoadChanges(action.projectId, action.loadId, action.load).pipe(
            map(
              (response: ApplyResponse) => LoadActions.applyLoadChangesSuccess({ applyResponse: response })
            ),
            catchError((error) => {
              console.log(error);
              return of(LoadActions.applyLoadChangesFailure({ error }));
            }
            )
          )
        }
      )
    )
  );

  callLoadActionsUpdateLoadOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.setLoadTypeId, LoadActions.setLoadTypeIsDomesticLighting,
        LoadActions.setLoadTypeSocketIsForSpecificEquipment, LoadActions.setLoadTypeSocketUsedByInstructedOrSkilledPerson,
        LoadActions.setLoadTypeSocketUsedUnderSupervision, LoadActions.setLoadTypeSocketNotInDwelling,
        LoadActions.setLoadPhase),
      withLatestFrom(this.loadFacade$.fetchedProjectId$),
      withLatestFrom(this.loadFacade$.fetchedLoadId$),
      withLatestFrom(this.loadFacade$.fetchedLoad$),
      switchMap(
        ([[[action, projectId], loadId], load]) => [LoadActions.updateLoadOptions({ projectId: projectId!, loadId: loadId!, load: load! })]
      )
    )
  );
}

import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CableActions from './cable.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';

import { CableService } from '../services/cable.services';
import { CableEntity, CableEuroClassificationOptions, CableLengthOptions } from './cable.models';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { CableFacade } from './cable.facade';

@Injectable()
export class CableEffects {
  private actions$ = inject(Actions);
  private cableService$ = inject(CableService);
  private cableFacade$ = inject(CableFacade);

getCableOptions$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.getCableOptions),
  switchMap(
    action => {
      return this.cableService$.getCableOptions(action.projectId, action.cableId).pipe(
        map(
          (response: CableEntity) => {
            return CableActions.getCableOptionsSuccess({
              projectId: action.projectId, cableId: action.cableId, cable: response
            });
          }
        ),
        catchError((error) => of(CableActions.getCableOptionsFailure({error})))
      )
    }
  )
)
);

getCableOptionsWithCurrentState$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.updateCableOptions),
  switchMap(
    action => {
      return this.cableService$.getCableOptionsWithCurrentState(action.projectId, action.cableId, action.cable).pipe(
        map(
          (response: CableEntity) => CableActions.updateCableOptionsSuccess({cable: response})
        ),
        catchError((error) => of(CableActions.updateCableOptionsFailure({error}))
      )
      )
    }
  )
)
);

updateCable$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.applyCableChanges),
  switchMap(
    action => {
      return this.cableService$.applyCableChanges(action.projectId, action.cableId, action.cable).pipe(
        map(
          (response: ApplyResponse) => CableActions.applyCableChangesSuccess({applyResponse: response})
        ),
        catchError((error) => {
          console.log(error);
            
          return of(CableActions.applyCableChangesFailure({error}));
        }
        )
      )
    }
  )
)
);

callCableActionsGetCableOptions$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.setCableType, CableActions.setInstallationMethod),
  withLatestFrom(this.cableFacade$.fetchedProjectId$),
  withLatestFrom(this.cableFacade$.fetchedCableId$),
  withLatestFrom(this.cableFacade$.fetchedCable$),
  switchMap(
    ([[[action, projectId], cableId], cable]) => [CableActions.updateCableOptions({projectId: projectId!, cableId: cableId!, cable: cable!})]
  )
)
);

getCableEuroClassificationOptions$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.getCableEuroClassificationOptions),
  switchMap(
    action => {
      return this.cableService$.getCableEuroClassificationOptions(action.euroClass).pipe(
        map(
          (response: CableEuroClassificationOptions) => CableActions.getCableEuroClassificationOptionsSuccess({cableEuroClassificationOptions: response})
        ),
        catchError((error) => of(CableActions.getCableEuroClassificationOptionsFailure({error})))
      )
    }
  )
)
);

}
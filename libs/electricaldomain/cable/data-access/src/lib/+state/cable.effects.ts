import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CableActions from './cable.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';

import { CableService } from '../services/cable.services';
import { CableEntity, CableEuroClassificationOptions, GetCalculatedCdRequest } from './cable.models';
import { ApplyResponse, RegulatoryAuthority } from '../../../../../common/data-access/src/lib/common.models';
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
  ofType(CableActions.setCableType, CableActions.setInstallationMethod, CableActions.setConfiguration),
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

callCableActionsGetCalculatedCd$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.setDepthOfLay),
  switchMap(
    (action) => [CableActions.getCalculatedCd()]
  )
)
);

getCalculatedCd$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.getCalculatedCd),
  withLatestFrom(this.cableFacade$.fetchedCable$),
  switchMap(
    ([action, cable]) => {
      let getCalculatedCdRequest = {} as GetCalculatedCdRequest;

      // //TODO add real RegulatoryAuthority
      // console.log("regulatoryAuthority: " + RegulatoryAuthority.UKAMD2);
      // console.log("cableTypeId: " +  cable?.cableType?.id!);
      // console.log("cablePhase: " +  cable?.phase!);
      // console.log("installationMethodId: " +  cable?.installationMethod?.id!);
      // console.log("depthOfLay: " +  cable?.inGroundProperties?.depthOfLay!);
      // console.log("cableSizeId: " +  cable?.size?.id!);
      // console.log("isCableSizeAuto: " +  cable?.size?.isAuto!);

      getCalculatedCdRequest = {
        //TODO add real RegulatoryAuthority
        regulatoryAuthority: RegulatoryAuthority.UKAMD2,
        cableTypeId: cable?.cableType?.id!,
        cablePhase: cable?.phase!,
        installationMethodId: cable?.installationMethod?.id!,
        depthOfLay: cable?.inGroundProperties?.depthOfLay!,
        cableSizeId: cable?.size?.id!,
        isCableSizeAuto: cable?.size?.isAuto!,
      };

      return this.cableService$.getCalculatedCd(getCalculatedCdRequest!).pipe(
        map(
          (response: number | undefined) => {
            // console.log("response: " + response);
            return CableActions.getCalculatedCdSuccess({calculatedCd: response})
          }
        ),
        catchError((error) => {
          console.log(error.error.errors);
          alert(error.message);
          return of(CableActions.getCalculatedCdFailure({error}));
        }
        )
      )
    }
  )
)
);

}
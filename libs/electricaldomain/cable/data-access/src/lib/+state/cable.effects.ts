import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CableActions from './cable.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';

import { CableService } from '../services/cable.services';
import { AllowanceType, CableEntity, CableEuroClassificationOptions, CableLengthOptions } from './cable.models';
import { SelectionOption, SelectionOptions, ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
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
            console.log('cable response1 is:', response);

            // Test code - remove before PR: -->
            let response2 = structuredClone(response);

            // if (response2.options == null){return CableActions.getCableOptionsSuccess({ cable: response });}

            let meters: SelectionOption<AllowanceType> = {
              value: AllowanceType.Meters,
               displayValue: "Meters",
                available: true,
                 notAvailableReason: ""
            };
            let percentage: SelectionOption<AllowanceType> = {
              value: AllowanceType.Percentage,
               displayValue: "Percentage",
                available: true,
                 notAvailableReason: ""
            };
            let allowanceTypes: SelectionOptions<AllowanceType> = {
              availableOptions: [meters, percentage],
              available: true,
              notAvailableReason: ""
         }
            response2.options!.length = {
               length: {
                available: true, notAvailableReason: "",
                minValue: 0, minValueInclusive: false,
                maxValue: 10000, maxValueInclusive: true,
                decimalPlaces: 3
                },
              // length: structuredClone(response.options?.length.length!),
                overrideDesignAllowance: { 
                  available: true, notAvailableReason: "",
                  minValue: 0, minValueInclusive: true,
                  maxValue: 100, maxValueInclusive: true,
                  decimalPlaces: 3
                  },
              // overrideDesignAllowance: response.options?.length.overrideDesignAllowance!,
                  shouldOverrideDesignAllowance: {
                    available: true, notAvailableReason: "zzz"
                  },
              // shouldOverrideDesignAllowance: response.options?.length.shouldOverrideDesignAllowance!,
                  overrideDesignAllowanceType: allowanceTypes
              };
            //  ^--<-- Test code - remove before PR
            // console.log('cable response2 is:', response2);
            return CableActions.getCableOptionsSuccess({ projectId: action.projectId, cableId: action.cableId, cable: response2 });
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
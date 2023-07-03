import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CableActions from './cable.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

import { CableService } from '../services/cable.services';
import { AllowanceType, CableEntity, CableEuroClassificationOptions, CableLengthOptions } from './cable.models';
import { SelectionOption, SelectionOptions, ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';

@Injectable()
export class CableEffects {
  private actions$ = inject(Actions);
  private cableService$ = inject(CableService);

getCableOptions$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.getCableOptions),
  switchMap(
    action => {
      return this.cableService$.getCableOptions(action.projectId, action.cableId).pipe(
        map(
          (response: CableEntity) => {

            // Test code - remove before PR: -->
            let response2 = structuredClone(response);

            // if (response2.options == null){return CableActions.getCableOptionsSuccess({ cable: response });}

            let meters: SelectionOption<AllowanceType> = {
              value: AllowanceType.Meters,
               displayValue: "rx-m",
                available: true,
                 notAvailableReason: ""
            };
            let percentage: SelectionOption<AllowanceType> = {
              value: AllowanceType.Percentage,
               displayValue: "rx-%",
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
                maxValue: 99, maxValueInclusive: true,
                decimalPlaces: 3
                },
                overrideDesignAllowance: { 
                  available: true, notAvailableReason: "",
                  minValue: 0, minValueInclusive: true,
                  maxValue: 88, maxValueInclusive: true,
                  decimalPlaces: 3
                  },
                  shouldOverrideDesignAllowance: {
                    available: true, notAvailableReason: "zzz"
                  },
                  overrideDesignAllowanceType: allowanceTypes
              };
            //  ^--<-- Test code - remove before PR
            return CableActions.getCableOptionsSuccess({ cable: response2 });
          }
        ),
        catchError((error) => of(CableActions.getCableOptionsFailure({error})))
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
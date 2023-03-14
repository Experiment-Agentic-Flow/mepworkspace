import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';
import { of } from 'rxjs';
import { catchError, map, mapTo, switchMap } from 'rxjs/operators';

import * as SupplyActions from './supply.actions';
import {ApplyResponse, SupplyEntity} from './supply.models';
import * as SupplyFeature from './supply.reducer';
import { SupplyService } from './supply.services';

@Injectable()
export class SupplyEffects {
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.initSupply),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SupplyActions.loadSupplySuccess({ supply: [] });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SupplyActions.loadSupplyFailure({ error });
        },
      })
    )
  );
  addSupply$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.addSupply),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SupplyActions.addSupplySuccess({ supply: action.supply });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SupplyActions.addSupplyFailure({ error });
        },
      })
    )
  );
  deleteSupply$ = createEffect(() =>
  this.actions$.pipe(
    ofType(SupplyActions.deleteSupply),
    fetch({
      run: (action) => {
        // Your custom service 'load' logic goes here. For now just return a success action...
        return SupplyActions.deleteSupplySuccess({ supply: action.supply });
      },
      onError: (action, error) => {
        console.error('Error', error);
        return SupplyActions.deleteSupplyFailure({ error });
      },
    })
  )
);
  selectSupply$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.selectSupply),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SupplyActions.selectSupplySuccess({ supplyId: action.supplyId });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SupplyActions.selectSupplyFailure({ error });
        },
      })
    )
  );

getSupplyOptions$ = createEffect(() =>
// this.actions$.pipe(
//   ofType(SupplyActions.initializeSupply),
//   fetch({
//     run: (action) => {
//       // Your custom service 'load' logic goes here. For now just return a success action...
//       return SupplyActions.initializeSupplySuccess({ projectId: action.projectId, supplyId: action.supplyId});
//     },
//     onError: (action, error) => {
//       console.error('Error', error);
//       return SupplyActions.selectSupplyFailure({ error });
//     },
//   })
// )

// this.actions$.pipe(
//   ofType(SupplyActions.initializeSupply),
//   switchMap((action) => {
//     return this.supplyService.getSupplyOptions(action.projectId, action.supplyId).pipe(
//       mapTo(action.getSupplyOptions({ action.projectId, action.supplyId })),
      
//     );
//   })
// )

//Old method working
// this.actions$.pipe(
//   ofType(SupplyActions.initializeSupply),
//   switchMap((action)=> {
//     return this.supplyService.getSupplyOptions(action.projectId, action.supplyId).pipe(
//       mapTo(SupplyActions.initializeSupplySuccess({ projectId: action.projectId, supplyId: action.supplyId })),
//       catchError((error) => of(SupplyActions.initializeSupplyFailure({ error })))
//     );
//   })
// )

// this.actions$.pipe(
//   ofType(SupplyActions.initializeSupply),
//   switchMap((action: SupplyEntity)=> {
//     return this.supplyService.getSupplyOptions(action.projectId, action.supplyId).pipe(
//       mapTo(SupplyActions.initializeSupplySuccess({ 
//         supply: action })),
//       catchError((error) => of(SupplyActions.initializeSupplyFailure({ error })))
//     );
//   })
// )

this.actions$.pipe(
  ofType(SupplyActions.initializeSupply),
  switchMap(
    action => {
      return this.supplyService.getSupplyOptions(action.projectId, action.supplyId).pipe(
        map(
          (response: SupplyEntity) => SupplyActions.initializeSupplySuccess({supply: response}),
          catchError((error) => of(SupplyActions.initializeSupplyFailure({ error })))
        )
      )
    }
  )
)
);


getSupplyOptionsWithCurrentState$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.updateSupplyOptions),
  switchMap(
    action => {
      return this.supplyService.getSupplyOptionsWithCurrentState(action.projectId, action.supplyId, action.viewSupply).pipe(
        map(
          (response: SupplyEntity) => SupplyActions.updateSupplyOptionsSuccess({supply: response}),
          catchError((error) => of(SupplyActions.updateSupplyOptionsFailure({ error })))
        )
      )
    }
  )
)
);

updateSupply$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.updateSupply),
  switchMap(
    action => {
      return this.supplyService.updateSupply(action.projectId, action.supplyId, action.viewSupply).pipe(
        map(
          (response: ApplyResponse) => SupplyActions.updateSupplySuccess({applyResponse: response}),
          catchError((error) => {
            console.log(error);
            
            return of(SupplyActions.updateSupplyFailure({ error }))}
            )
        )
      )
    }
  )
)
);

getSinglePhaseNominalVoltage$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.update1PhaseVoltage),
  switchMap(
    action => {
      return this.supplyService.getSinglePhaseNominalVoltage(action.voltage).pipe(
        map(
          (response: number) => SupplyActions.update1PhaseVoltageSuccess({voltage: response}),
          catchError((error) => of(SupplyActions.update1PhaseVoltageFailure({ error })))
        )
      )
    }
  )
)
);

getThreePhaseNominalVoltage$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.update3PhaseVoltage),
  switchMap(
    action => {
      return this.supplyService.getThreePhaseNominalVoltage(action.voltage).pipe(
        map(
          (response: number) => SupplyActions.update3PhaseVoltageSuccess({voltage: response}),
          catchError((error) => of(SupplyActions.update3PhaseVoltageFailure({ error })))
        )
      )
    }
  )
)
);

  constructor(private readonly actions$: Actions, private readonly supplyService: SupplyService) {}
}

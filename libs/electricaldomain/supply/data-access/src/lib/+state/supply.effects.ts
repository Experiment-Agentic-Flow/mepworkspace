import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { fetch } from '@nrwl/angular';
import { of } from 'rxjs';
import { catchError, map, mapTo, switchMap, withLatestFrom } from 'rxjs/operators';

import * as SupplyActions from './supply.actions';
import * as SupplySelectors from './supply.selectors';
import {ApplyResponse, SupplyEntity} from './supply.models';
import * as SupplyFeature from './supply.reducer';
import { SupplyService } from './supply.services';
import { SupplyComponent } from "libs/electricaldomain/supply/feature/src/lib/components/supply/supply.component";
import { SupplyFacade } from './supply.facade';

@Injectable()
export class SupplyEffects {

getSupplyOptions$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.initializeSupply),
  switchMap(
    action => {
      return this.supplyService.getSupplyOptions(action.projectId, action.supplyId).pipe(
        map(
          (response: SupplyEntity) => SupplyActions.initializeSupplySuccess({projectId: action.projectId, supplyId: action.supplyId, supply: response})
        ),
        catchError((error) => of(SupplyActions.initializeSupplyFailure({error})))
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
        ),
        catchError((error) => of(SupplyActions.updateSupplyOptionsFailure({error}))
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
          (response: ApplyResponse) => SupplyActions.updateSupplySuccess({applyResponse: response})
        ),
        catchError((error) => {
          console.log(error);
            
          return of(SupplyActions.updateSupplyFailure({error}))}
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
          (response: number) => SupplyActions.update1PhaseVoltageSuccess({voltage: response})
        ),
        catchError((error) => of(SupplyActions.update1PhaseVoltageFailure({error})))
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
          (response: number) => SupplyActions.update3PhaseVoltageSuccess({voltage: response})
        ),
        catchError((error) => of(SupplyActions.update3PhaseVoltageFailure({error})))
      )
    }
  )
)
);

callSupplyActionsUpdateSupplyOptions$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.update3PhaseVoltageSuccess, SupplyActions.update1PhaseVoltageSuccess, SupplyActions.setSystemEarthing, SupplyActions.setProtectiveEquipotentialBonding),
  withLatestFrom(this.supplyFacade.fetchedProjectId$),
  withLatestFrom(this.supplyFacade.fetchedSupplyId$),
  withLatestFrom(this.supplyFacade.fetchedSupply$),
  switchMap(
    ([[[action, projectId], supplyId], supply]) => [SupplyActions.updateSupplyOptions({projectId: projectId!, supplyId: supplyId!, viewSupply: supply!})]
  )
)
);

callSupplyActionsUpdate3PhaseVoltageWhen3PhaseOrUpdateSupplyOptions$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.setPhase, SupplyActions.set1PhaseVoltage),
  withLatestFrom(this.supplyFacade.fetchedProjectId$),
  withLatestFrom(this.supplyFacade.fetchedSupplyId$),
  withLatestFrom(this.supplyFacade.fetchedSupply$),
  switchMap(
    ([[[action, projectId], supplyId], supply]) => {
      if(SupplyComponent.isThreePhase(supply!.phase!)){
        return [SupplyActions.update3PhaseVoltage({voltage: supply!.nominalSinglePhaseVoltage!})];
      }
      else{
        return [SupplyActions.updateSupplyOptions({projectId: projectId!, supplyId: supplyId!, viewSupply: supply!})];
      }
    }
  )
)
);

callSupplyActionsUpdate1PhaseVoltage$ = createEffect(() =>

this.actions$.pipe(
  ofType(SupplyActions.set3PhaseVoltage),
  switchMap(
    action => [SupplyActions.update1PhaseVoltage({voltage: action.voltage})]
  )
)
);

  constructor(private readonly actions$: Actions, private readonly supplyService: SupplyService, private store: Store<any>, private supplyFacade: SupplyFacade) {}
}

import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType, act } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import { Observable, of } from 'rxjs';
import { catchError, map, mapTo, switchMap, withLatestFrom } from 'rxjs/operators';

import * as SupplyActions from './supply.actions';
import { SupplyEntity, GetFaultLevelsRequest } from './supply.models';
import {
  ApplyResponse,
  FaultLevels,
  FaultLevelsResponse,
  OptionsWrapper,
  TnEarthingSettings,
  TnEarthingSettingsOptions,
  TnFaultLevelRequest,
} from '../../../../../common/data-access/src/lib/common.models';
import { isConnectionType3Phase, isThreePhase, isTnSystemEarthing, phaseCountFromConnectionType } from '../../../../../common/data-access/src/lib/common.functions';
import * as SupplyFeature from './supply.reducer';
import { SupplyService } from './supply.services';
import { SupplyFacade } from './supply.facade';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';

@Injectable()
export class SupplyEffects {
  private webViewService = inject(WebViewService);

  getSupplyOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.initializeSupply),
      switchMap((action) => {
        return this.supplyService.getSupplyOptions(action.projectId, action.supplyId).pipe(
          map((response: SupplyEntity) =>
            SupplyActions.initializeSupplySuccess({
              projectId: action.projectId,
              supplyId: action.supplyId,
              supply: response,
            })
          ),
          catchError((error) => of(SupplyActions.initializeSupplyFailure({ error })))
        );
      })
    )
  );

  getSupplyOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.updateSupplyOptions),
      switchMap((action) => {
        return this.supplyService
          .getSupplyOptionsWithCurrentState(action.projectId, action.supplyId, action.viewSupply)
          .pipe(
            map((response: SupplyEntity) =>
              SupplyActions.updateSupplyOptionsSuccess({
                supply: response,
                withUlteriorGetPhaseFaultLevels: action.withUlteriorGetPhaseFaultLevels,
              })
            ),
            catchError((error) => of(SupplyActions.updateSupplyOptionsFailure({ error })))
          );
      })
    )
  );

  updateSupply$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.updateSupply),
      switchMap((action) => {
        return this.supplyService.updateSupply(action.projectId, action.supplyId, action.viewSupply).pipe(
          map((response: ApplyResponse) => SupplyActions.updateSupplySuccess({ applyResponse: response })),
          catchError((error) => {
            console.log(error);

            return of(SupplyActions.updateSupplyFailure({ error }));
          })
        );
      })
    )
  );

  applySupplyChangesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.updateSupplySuccess),
      switchMap(
        action => {
          return of(SupplyActions.emitSupplyTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
        }
      )
    )
  );

  emitSupplyTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.emitSupplyTriggeredEvents),
      switchMap(
        action => {
          this.webViewService.postMessage({
            type: 'eventsTriggered',
            data: {
              eventIds: action.eventIds
            }
          });
          return of(SupplyActions.emitSupplyTriggeredEventsSuccess());
        }
      )
    )
  );

  getSinglePhaseNominalVoltage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.update1PhaseVoltage),
      switchMap((action) => {
        return this.supplyService.getSinglePhaseNominalVoltage(action.voltage).pipe(
          map((response: number) => SupplyActions.update1PhaseVoltageSuccess({ voltage: response })),
          catchError((error) => of(SupplyActions.update1PhaseVoltageFailure({ error })))
        );
      })
    )
  );

  getThreePhaseNominalVoltage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.update3PhaseVoltage),
      switchMap((action) => {
        return this.supplyService.getThreePhaseNominalVoltage(action.voltage).pipe(
          map((response: number) => SupplyActions.update3PhaseVoltageSuccess({ voltage: response })),
          catchError((error) => of(SupplyActions.update3PhaseVoltageFailure({ error })))
        );
      })
    )
  );

  getFaultLevels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.getFaultLevels),
      withLatestFrom(this.supplyFacade.fetchedSupply$),
      switchMap(([action, supply]) => {
        let getFaultLevelsRequest = {} as GetFaultLevelsRequest;

        if (action.typeOfFaultLevel === 'Phase') {
          // console.log("type: " + action.typeOfFaultLevel);
          // console.log("action.changedProperty: " + action.changedProperty);
          // console.log("phase: " + (isThreePhase(supply!.phase!) ? 3 : 1));
          // console.log("nominalVoltage: " + (isThreePhase(supply!.phase!) ? supply!.nominalThreePhaseVoltage! : supply!.nominalSinglePhaseVoltage!));
          // console.log("supply!.phaseFaultLevels!.faultCurrent!: " + supply!.phaseFaultLevels!.faultCurrent!);
          // console.log("supply!.phaseFaultLevels!.powerFactor!: " + supply!.phaseFaultLevels!.powerFactor!);
          // console.log("supply!.phaseFaultLevels!.ze!: " + supply!.phaseFaultLevels!.ze!);
          // console.log("supply!.phaseFaultLevels!.re!: " + supply!.phaseFaultLevels!.re!);
          // console.log("supply!.phaseFaultLevels!.xe!: " + supply!.phaseFaultLevels!.xe!);

          getFaultLevelsRequest = {
            type: action.typeOfFaultLevel,
            changedProperty: action.changedProperty,
            phase: phaseCountFromConnectionType(supply!.connectionType!),
            nominalVoltage: isConnectionType3Phase(supply!.connectionType!)
              ? supply!.nominalThreePhaseVoltage!
              : supply!.nominalSinglePhaseVoltage!,
            faultCurrent: supply!.phaseFaultLevels!.faultCurrent!,
            powerFactor: supply!.phaseFaultLevels!.powerFactor!,
            ze: supply!.phaseFaultLevels!.ze!,
            re: supply!.phaseFaultLevels!.re!,
            xe: supply!.phaseFaultLevels!.xe!,
          };
        } else if (action.typeOfFaultLevel === 'Earth') {
          // console.log("type: " + action.typeOfFaultLevel);
          // console.log("action.changedProperty: " + action.changedProperty);
          // console.log("phase: " + (isThreePhase(supply!.phase!) ? 3 : 1));
          // console.log("nominalVoltage: " + (isThreePhase(supply!.phase!) ? supply!.nominalThreePhaseVoltage! : supply!.nominalSinglePhaseVoltage!));
          // console.log("supply!.earthFaultLevels!.faultCurrent!: " + supply!.earthFaultLevels!.faultCurrent!);
          // console.log("supply!.earthFaultLevels!.powerFactor!: " + supply!.earthFaultLevels!.powerFactor!);
          // console.log("supply!.earthFaultLevels!.ze!: " + supply!.earthFaultLevels!.ze!);
          // console.log("supply!.earthFaultLevels!.re!: " + supply!.earthFaultLevels!.re!);
          // console.log("supply!.earthFaultLevels!.xe!: " + supply!.earthFaultLevels!.xe!);

          getFaultLevelsRequest = {
            type: action.typeOfFaultLevel,
            changedProperty: action.changedProperty,
            phase: phaseCountFromConnectionType(supply!.connectionType!),
            nominalVoltage: isConnectionType3Phase(supply!.connectionType!)
              ? supply!.nominalThreePhaseVoltage!
              : supply!.nominalSinglePhaseVoltage!,
            faultCurrent: supply!.earthFaultLevels!.faultCurrent!,
            powerFactor: supply!.earthFaultLevels!.powerFactor!,
            ze: supply!.earthFaultLevels!.ze!,
            re: supply!.earthFaultLevels!.re!,
            xe: supply!.earthFaultLevels!.xe!,
          };
        }

        return this.supplyService.getFaultLevels(getFaultLevelsRequest!).pipe(
          map((response: FaultLevels) => {
            // console.log("response.faultCurrent: " + response.faultCurrent);
            // console.log("response.powerFactor: " + response.powerFactor);
            // console.log("response.ze: " + response.ze);
            // console.log("response.re: " + response.re);
            // console.log("response.xe: " + response.xe);

            return SupplyActions.getFaultLevelsSuccess({
              typeOfFaultLevel: action.typeOfFaultLevel,
              faultLevels: response,
              withUlteriorGetEarthFaultLevels: action.withUlteriorGetEarthFaultLevels,
            });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(SupplyActions.getFaultLevelsFailure({ error }));
          })
        );
      })
    )
  );

  callSupplyActionsUpdateSupplyOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        SupplyActions.setSystemEarthing,
        SupplyActions.setProtectiveEquipotentialBonding,
        SupplyActions.fetchVoltageDropSettingsOptions
      ),
      withLatestFrom(this.supplyFacade.fetchedProjectId$),
      withLatestFrom(this.supplyFacade.fetchedSupplyId$),
      withLatestFrom(this.supplyFacade.fetchedSupply$),
      switchMap(([[[action, projectId], supplyId], supply]) => [
        SupplyActions.updateSupplyOptions({
          projectId: projectId!,
          supplyId: supplyId!,
          viewSupply: supply!,
          withUlteriorGetPhaseFaultLevels: false,
        }),
      ])
    )
  );

  callSupplyActionsUpdateSupplyOptionsWithUlteriorGetFaultLevels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.update3PhaseVoltageSuccess, SupplyActions.update1PhaseVoltageSuccess),
      withLatestFrom(this.supplyFacade.fetchedProjectId$),
      withLatestFrom(this.supplyFacade.fetchedSupplyId$),
      withLatestFrom(this.supplyFacade.fetchedSupply$),
      switchMap(([[[action, projectId], supplyId], supply]) => [
        SupplyActions.updateSupplyOptions({
          projectId: projectId!,
          supplyId: supplyId!,
          viewSupply: supply!,
          withUlteriorGetPhaseFaultLevels: true,
        }),
      ])
    )
  );

  callSupplyActionsUpdate3PhaseVoltageWhen3PhaseOrUpdateSupplyOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setConnectionType, SupplyActions.setSpecificPhase, SupplyActions.set1PhaseVoltage),
      withLatestFrom(this.supplyFacade.fetchedProjectId$),
      withLatestFrom(this.supplyFacade.fetchedSupplyId$),
      withLatestFrom(this.supplyFacade.fetchedSupply$),
      switchMap(([[[action, projectId], supplyId], supply]) => {
        if (isConnectionType3Phase(supply!.connectionType!)) {
          return [SupplyActions.update3PhaseVoltage({ voltage: supply!.nominalSinglePhaseVoltage! })];
        } else {
          return [
            SupplyActions.updateSupplyOptions({
              projectId: projectId!,
              supplyId: supplyId!,
              viewSupply: supply!,
              withUlteriorGetPhaseFaultLevels: true,
            }),
          ];
        }
      })
    )
  );

  callSupplyActionsUpdate1PhaseVoltage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.set3PhaseVoltage),
      switchMap((action) => [SupplyActions.update1PhaseVoltage({ voltage: action.voltage })])
    )
  );

  getFaultLevelsForFaultLevelFaultCurrent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setFaultLevelFaultCurrent),
      switchMap((action) => [
        SupplyActions.getFaultLevels({
          typeOfFaultLevel: action.typeOfFaultLevel,
          changedProperty: 'FaultCurrent',
          withUlteriorGetEarthFaultLevels: false,
        }),
      ])
    )
  );

  getFaultLevelsForFaultLevelPowerFactor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setFaultLevelPowerFactor),
      switchMap((action) => [
        SupplyActions.getFaultLevels({
          typeOfFaultLevel: action.typeOfFaultLevel,
          changedProperty: 'PowerFactor',
          withUlteriorGetEarthFaultLevels: false,
        }),
      ])
    )
  );

  getFaultLevelsForFaultLevelZe$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setFaultLevelZe),
      switchMap((action) => [
        SupplyActions.getFaultLevels({
          typeOfFaultLevel: action.typeOfFaultLevel,
          changedProperty: 'Ze',
          withUlteriorGetEarthFaultLevels: false,
        }),
      ])
    )
  );

  getFaultLevelsForFaultLevelRe$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setFaultLevelRe),
      switchMap((action) => [
        SupplyActions.getFaultLevels({
          typeOfFaultLevel: action.typeOfFaultLevel,
          changedProperty: 'Re',
          withUlteriorGetEarthFaultLevels: false,
        }),
      ])
    )
  );

  getFaultLevelsForFaultLevelXe$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setFaultLevelXe),
      switchMap((action) => [
        SupplyActions.getFaultLevels({
          typeOfFaultLevel: action.typeOfFaultLevel,
          changedProperty: 'Xe',
          withUlteriorGetEarthFaultLevels: false,
        }),
      ])
    )
  );

  getPhaseFaultLevelsAfterUpdateSupplyOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.updateSupplyOptionsSuccess),
      switchMap((action) => {
        if (action.withUlteriorGetPhaseFaultLevels) {
          // It is irrelevant as far as the service is concerned if the changedProperty is "NominalVoltage" or if the changedProperty is "Phase",
          // thus the following code works ok for both NominalVoltage or Phase changes.
          return [
            SupplyActions.getFaultLevels({
              typeOfFaultLevel: 'Phase',
              changedProperty: 'NominalVoltage',
              withUlteriorGetEarthFaultLevels: true,
            }),
          ];
        }

        return [SupplyActions.noAction()];
      })
    )
  );

  getEarthFaultLevelsAfterGetFaultLevels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.getFaultLevelsSuccess),
      switchMap((action) => {
        if (action.withUlteriorGetEarthFaultLevels) {
          // It is irrelevant as far as the service is concerned if the changedProperty is "NominalVoltage" or if the changedProperty is "Phase",
          // thus the following code works ok for both NominalVoltage or Phase changes.
          return [
            SupplyActions.getFaultLevels({
              typeOfFaultLevel: 'Earth',
              changedProperty: 'NominalVoltage',
              withUlteriorGetEarthFaultLevels: false,
            }),
          ];
        }

        return [SupplyActions.noAction()];
      })
    )
  );

  setTnEarthiningSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.setTnEarthingSettings),
      switchMap((action) => {
        if (action.isRequiredFetchingOption)
          return [
            SupplyActions.fetchTnEarthingSettingsOptions({
              phase: action.phase,
              tnEarthingSettings: action.tnEarthingSettings,
            }),
          ];
        else return [SupplyActions.noAction()];
      })
    )
  );

   getTnEarthingSettingOption$ = createEffect(() =>
     this.actions$.pipe(
       ofType(SupplyActions.fetchTnEarthingSettingsOptions),
       switchMap((action) => {
         return this.supplyService.getTnEarthingsSettingsOptions(action.phase, action.tnEarthingSettings).pipe(
           map((response: OptionsWrapper<TnEarthingSettings, TnEarthingSettingsOptions>) =>
             SupplyActions.fetchTnEarthingSettingsOptionsSuccess({ tnEarthingSettingsOptions: response.options! })
           ),
           catchError((error) => of(SupplyActions.fetchTnEarthingSettingsOptionsFailure({ error })))
         );
       })
     )
   );

  calcFaultLevelByTnSupplySystem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.calcFaultLevelByTnSupply),
      withLatestFrom(this.supplyFacade.fetchedSupply$),
      switchMap(([action, supply]) => {
        let faulLevelRequest: TnFaultLevelRequest = {
          phase: phaseCountFromConnectionType(supply!.connectionType!),
          phaseNominalVoltage: isConnectionType3Phase(supply!.connectionType!)
            ? supply!.nominalThreePhaseVoltage!
            : supply!.nominalSinglePhaseVoltage!,
          tnEarthingSettings: supply!.tnEarthingSettings!,
        };

        return this.supplyService.getFaultLevelsByTnSupply(faulLevelRequest).pipe(
          map((response: FaultLevelsResponse) =>
            SupplyActions.calcFaultLevelByTnSupplySuccess({ faultLevelResponse: response })
          ),
          catchError((error) => of(SupplyActions.calcFaultLevelByTnSupplyFailure({ error })))
        );
      })
    )
  );
  constructor(
    private readonly actions$: Actions,
    private readonly supplyService: SupplyService,
    private supplyFacade: SupplyFacade
  ) {}
}

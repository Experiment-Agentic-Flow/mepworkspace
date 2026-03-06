import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, filter, map, pairwise, switchMap, withLatestFrom } from 'rxjs/operators';

import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import {
  checkAndCoerceNumber,
  getClientApplicationName,
  isConnectionType3Phase,
  phaseCountFromConnectionType,
} from '../../../../../common/data-access/src/lib/common.functions';
import {
  ApplyResponse,
  FaultLevels,
  FaultLevelsResponse,
  OptionsWrapper,
  TnEarthingSettings,
  TnEarthingSettingsOptions,
  TnFaultLevelRequest,
} from '../../../../../common/data-access/src/lib/common.models';
import * as SupplyActions from './supply.actions';
import { SupplyFacade } from './supply.facade';
import {
  FaultCurrent,
  GetFaultLevelsRequest,
  NominalVoltage,
  PowerFactor,
  Re,
  SupplyEntity,
  ViewSupply,
  Xe,
  Ze,
} from './supply.models';
import { SupplyService } from './supply.services';
import { EVENT_ED_APPLY_BUTTON_PRESSED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Injectable()
export class SupplyEffects {
  private webViewService = inject(WebViewService);
  private aptrinsicService = inject(AptrinsicService);
  private applyStateService = inject(ApplyStateService);
  private uiConfigReaderService = inject(UiConfigReaderService);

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
          map((response: ApplyResponse) => {
            const aptrinsicParams = {
              AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
              ComponentId: action.supplyId,
              ComponentType: 'Supply',
            };
            this.aptrinsicService.aptrinsicTrack(EVENT_ED_APPLY_BUTTON_PRESSED, aptrinsicParams);
            return SupplyActions.updateSupplySuccess({ applyResponse: response });
          }),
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
      switchMap((action) => {
        return of(SupplyActions.emitSupplyTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
      })
    )
  );

  emitSupplyTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.emitSupplyTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });
        return of(SupplyActions.emitSupplyTriggeredEventsSuccess());
      })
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
      withLatestFrom(
        this.supplyFacade.fetchedSupply$.pipe(
          pairwise() // Gets previous and current supply states
        )
      ),
      withLatestFrom(this.supplyFacade.fetchedNominalThreePhaseVoltageOptions$),
      withLatestFrom(this.supplyFacade.fetchedNominalSinglePhaseVoltageOptions$),
      withLatestFrom(this.supplyFacade.phaseFaultLevelsOptions$),
      withLatestFrom(this.supplyFacade.earthFaultLevelsOptions$),
      withLatestFrom(this.supplyFacade.fetchedProjectId$),
      withLatestFrom(this.supplyFacade.fetchedSupplyId$),
      switchMap(
        ([
          [
            [
              [
                [
                  [[action, [previousSupply, currentSupply]], nominalThreePhaseVoltageOptions],
                  nominalSinglePhaseVoltageOptions,
                ],
                phaseFaultLevelsOptions,
              ],
              earthFaultLevelsOptions,
            ],
            projectId,
          ],
          supplyId,
        ]) => {
          if (
            !previousSupply ||
            !currentSupply ||
            currentSupply.connectionType === undefined ||
            !nominalThreePhaseVoltageOptions ||
            !nominalSinglePhaseVoltageOptions ||
            !phaseFaultLevelsOptions ||
            !earthFaultLevelsOptions
          ) {
            return of(SupplyActions.getFaultLevelsFailure({ error: new Error('Undefined properties') }));
          }

          let getFaultLevelsRequest = {
            type: action.typeOfFaultLevel,
            changedProperty: action.changedProperty,
            phase: phaseCountFromConnectionType(currentSupply.connectionType),
            nominalVoltage: isConnectionType3Phase(currentSupply.connectionType)
              ? checkAndCoerceNumber(currentSupply.nominalThreePhaseVoltage, nominalThreePhaseVoltageOptions)
              : checkAndCoerceNumber(currentSupply.nominalSinglePhaseVoltage, nominalSinglePhaseVoltageOptions),
          } as GetFaultLevelsRequest;

          if (action.typeOfFaultLevel === CommonConstants.Phase) {
            getFaultLevelsRequest = {
              ...getFaultLevelsRequest,
              faultCurrent: checkAndCoerceNumber(
                currentSupply.phaseFaultLevels?.faultCurrent,
                phaseFaultLevelsOptions.faultCurrent
              ),
              powerFactor: checkAndCoerceNumber(
                currentSupply.phaseFaultLevels?.powerFactor,
                phaseFaultLevelsOptions.powerFactor
              ),
              ze: checkAndCoerceNumber(currentSupply.phaseFaultLevels?.ze, phaseFaultLevelsOptions.ze),
              re: checkAndCoerceNumber(currentSupply.phaseFaultLevels?.re, phaseFaultLevelsOptions.re),
              xe: checkAndCoerceNumber(currentSupply.phaseFaultLevels?.xe, phaseFaultLevelsOptions.xe),
            };
          } else if (action.typeOfFaultLevel === CommonConstants.Earth) {
            getFaultLevelsRequest = {
              ...getFaultLevelsRequest,
              faultCurrent: checkAndCoerceNumber(
                currentSupply.earthFaultLevels?.faultCurrent,
                earthFaultLevelsOptions.faultCurrent
              ),
              powerFactor: checkAndCoerceNumber(
                currentSupply.earthFaultLevels?.powerFactor,
                earthFaultLevelsOptions.powerFactor
              ),
              ze: checkAndCoerceNumber(currentSupply.earthFaultLevels?.ze, earthFaultLevelsOptions.ze),
              re: checkAndCoerceNumber(currentSupply.earthFaultLevels?.re, earthFaultLevelsOptions.re),
              xe: checkAndCoerceNumber(currentSupply.earthFaultLevels?.xe, earthFaultLevelsOptions.xe),
            };
          } else {
            return of(SupplyActions.getFaultLevelsFailure({ error: new Error('Invalid action.typeOfFaultLevel') }));
          }

          console.log('getFaultLevels -> request:');
          console.log(getFaultLevelsRequest);
          return this.supplyService.getFaultLevels(getFaultLevelsRequest).pipe(
            map((response: FaultLevels) => {
              console.log('getFaultLevels -> response:');
              console.log(response);

              // Aptrinsic tracking is done only for fault level changes (i.e. FaultCurrent, PowerFactor, Ze, Re, Xe)
              if (action.changedProperty !== NominalVoltage) {
                const { oldValue, newValue } = this.getOldAndNewFaultLevelValues(
                  action.typeOfFaultLevel,
                  action.changedProperty,
                  previousSupply,
                  response
                );
                const aptrinsicParams = {
                  AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
                  SupplyId: supplyId,
                  Activity: 'Change to Supply Fault Levels',
                  TypeOfFaultLevel: action.typeOfFaultLevel,
                  ChangedProperty: action.changedProperty,
                  OldValue: oldValue,
                  NewValue: newValue,
                };
                this.aptrinsicService.aptrinsicTrack('ED_Supply_Changes_FaultLevels', aptrinsicParams);
              }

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
        }
      )
    )
  );

  /**
   * Extract old/new values for Aptrinsic tracking based on fault level type and property.
   */
  private getOldAndNewFaultLevelValues(
    typeOfFaultLevel: string,
    changedProperty: string,
    previousSupply: ViewSupply,
    response: FaultLevels
  ): { oldValue: any; newValue: any } {
    let oldValue: any;
    let newValue: any;

    if (typeOfFaultLevel === CommonConstants.Phase) {
      switch (changedProperty) {
        case FaultCurrent:
          oldValue = previousSupply?.phaseFaultLevels?.faultCurrent;
          newValue = response?.faultCurrent;
          break;
        case PowerFactor:
          oldValue = previousSupply?.phaseFaultLevels?.powerFactor;
          newValue = response?.powerFactor;
          break;
        case Ze:
          oldValue = previousSupply?.phaseFaultLevels?.ze;
          newValue = response?.ze;
          break;
        case Re:
          oldValue = previousSupply?.phaseFaultLevels?.re;
          newValue = response?.re;
          break;
        case Xe:
          oldValue = previousSupply?.phaseFaultLevels?.xe;
          newValue = response?.xe;
          break;
        default:
          oldValue = undefined;
          newValue = undefined;
      }
    } else if (typeOfFaultLevel === CommonConstants.Earth) {
      switch (changedProperty) {
        case FaultCurrent:
          oldValue = previousSupply?.earthFaultLevels?.faultCurrent;
          newValue = response?.faultCurrent;
          break;
        case PowerFactor:
          oldValue = previousSupply?.earthFaultLevels?.powerFactor;
          newValue = response?.powerFactor;
          break;
        case Ze:
          oldValue = previousSupply?.earthFaultLevels?.ze;
          newValue = response?.ze;
          break;
        case Re:
          oldValue = previousSupply?.earthFaultLevels?.re;
          newValue = response?.re;
          break;
        case Xe:
          oldValue = previousSupply?.earthFaultLevels?.xe;
          newValue = response?.xe;
          break;
        default:
          oldValue = undefined;
          newValue = undefined;
      }
    } else {
      oldValue = undefined;
      newValue = undefined;
    }

    return { oldValue, newValue };
  }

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
      ofType(
        SupplyActions.update3PhaseVoltageSuccess,
        SupplyActions.update1PhaseVoltageSuccess,
        SupplyActions.setFaultLevelPowerFactor
      ),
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
      ofType(SupplyActions.setConnectionType, SupplyActions.set1PhaseVoltage),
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
          changedProperty: FaultCurrent,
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
          changedProperty: PowerFactor,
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
          changedProperty: Ze,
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
          changedProperty: Re,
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
          changedProperty: Xe,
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
              typeOfFaultLevel: CommonConstants.Phase,
              changedProperty: NominalVoltage,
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
              typeOfFaultLevel: CommonConstants.Earth,
              changedProperty: NominalVoltage,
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

  applyAfterUpdateSupplyOptionsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.updateSupplyOptionsSuccess, SupplyActions.getFaultLevelsSuccess),
      withLatestFrom(
        this.supplyFacade.fetchedProjectId$,
        this.supplyFacade.fetchedSupplyId$,
        this.supplyFacade.fetchedSupply$
      ),
      filter(() => this.applyStateService.applyAfterChangeState),
      switchMap(([, projectId, supplyId, supply]) => {
        this.applyStateService.applyAfterChangeState = false;
        return [
          SupplyActions.updateSupply({
            projectId: projectId!,
            supplyId: supplyId!,
            viewSupply: supply!,
          }),
        ];
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly supplyService: SupplyService,
    private supplyFacade: SupplyFacade
  ) {}
}

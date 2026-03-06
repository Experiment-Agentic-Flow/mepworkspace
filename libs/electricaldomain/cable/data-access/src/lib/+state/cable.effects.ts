import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';

import { of } from 'rxjs';
import { catchError, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import * as CableActions from './cable.actions';

import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { CableService } from '../services/cable.services';
import { CableFacade } from './cable.facade';
import {
  CableEntity,
  CableEuroClassificationOptions,
  CdCalculationRequest,
  CiCalculationRequest,
  CsCalculationRequest,
  ViewCable,
} from './cable.models';
import {
  convertRegulationToRegAuth,
  getClientApplicationName,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { EVENT_ED_APPLY_BUTTON_PRESSED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Injectable()
export class CableEffects {
  private actions$ = inject(Actions);
  private cableService$ = inject(CableService);
  private cableFacade$ = inject(CableFacade);
  private webViewService = inject(WebViewService);
  private aptrinsicService = inject(AptrinsicService);
  private applyService = inject(ApplyStateService);
  private uiConfigReaderService = inject(UiConfigReaderService);

  getBulkCables$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getBulkCables),
      switchMap((action) => {
        return this.cableService$.getBulkCables(action.projectId).pipe(
          map((response: CableEntity[]) => CableActions.getBulkCablesSuccess({ cables: response })),
          catchError((error) => of(CableActions.getBulkCablesFailure({ error })))
        );
      })
    )
  );

  getCableOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getCableOptions),
      switchMap((action) => {
        return this.cableService$.getCableOptions(action.projectId, action.cableId).pipe(
          map((response: CableEntity) => {
            return CableActions.getCableOptionsSuccess({
              projectId: action.projectId,
              cableId: action.cableId,
              cable: response,
            });
          }),
          catchError((error) => of(CableActions.getCableOptionsFailure({ error })))
        );
      })
    )
  );

  getCableOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.updateCableOptions),
      switchMap((action) => {
        return this.cableService$.getCableOptionsWithCurrentState(action.projectId, action.cableId, action.cable).pipe(
          mergeMap((response: CableEntity) => {
            const updateCableOptionsAction = CableActions.updateCableOptionsSuccess({ cable: response });

            if (this.applyService.applyAfterChangeState) {
              this.applyService.applyAfterChangeState = false;
              const applyChangesAction = CableActions.applyCableChanges({
                projectId: action.projectId,
                cableId: action.cableId,
                cable: action.cable,
              });
              return [updateCableOptionsAction, applyChangesAction];
            }

            return [updateCableOptionsAction];
          }),
          catchError((error) => of(CableActions.updateCableOptionsFailure({ error })))
        );
      })
    )
  );

  applyCableChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.applyCableChanges),
      switchMap((action) => {
        return this.cableService$.applyCableChanges(action.projectId, action.cableId, action.cable).pipe(
          map((response: ApplyResponse) => {
            const aptrinsicParams = {
              AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
              ComponentId: action.cableId,
              ComponentType: 'Cable',
            };
            this.aptrinsicService.aptrinsicTrack(EVENT_ED_APPLY_BUTTON_PRESSED, aptrinsicParams);
            return CableActions.applyCableChangesSuccess({ applyResponse: response });
          }),
          catchError((error) => {
            console.log(error);

            return of(CableActions.applyCableChangesFailure({ error }));
          })
        );
      })
    )
  );

  applyCableChangesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.applyCableChangesSuccess),
      switchMap((action) => {
        return of(CableActions.emitCableTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
      })
    )
  );

  emitCableTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.emitCableTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });
        return of(CableActions.emitCableTriggeredEventsSuccess());
      })
    )
  );

  callCableActionsUpdateCableOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CableActions.setCableType,
        CableActions.setCableTypeId,
        CableActions.setInstallationMethod,
        CableActions.setConfiguration,
        CableActions.setSizeIsAuto,
        CableActions.setReducedNeutral,
        CableActions.setNoInParallel,
        CableActions.setIsSpacedMoreThanTwo,
        CableActions.setNoGroupedCircuits,
        CableActions.setNoOfSupports,
        CableActions.setLiableToSimOverload,
        CableActions.setGroupingArrangement,
        CableActions.setSpacing,
        CableActions.updateConduitTrunkingMaterial,
        CableActions.setConnectionType,
        CableActions.setOverrideDesignAllowanceType
      ),
      withLatestFrom(this.cableFacade$.fetchedProjectId$),
      withLatestFrom(this.cableFacade$.fetchedCableId$),
      withLatestFrom(this.cableFacade$.fetchedCable$),
      switchMap(([[[action, projectId], cableId], cable]) => [
        CableActions.updateCableOptions({ projectId: projectId!, cableId: cableId!, cable: cable! }),
      ])
    )
  );

  getCableEuroClassificationOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getCableEuroClassificationOptions),
      switchMap((action) => {
        return this.cableService$.getCableEuroClassificationOptions(action.euroClass).pipe(
          map((response: CableEuroClassificationOptions) =>
            CableActions.getCableEuroClassificationOptionsSuccess({ cableEuroClassificationOptions: response })
          ),
          catchError((error) => of(CableActions.getCableEuroClassificationOptionsFailure({ error })))
        );
      })
    )
  );

  callCableActionsGetCalculatedCd$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.setDepthOfLay, CableActions.setSizeId),
      switchMap((action) => [CableActions.getCalculatedCd()])
    )
  );

  getCalculatedCd$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getCalculatedCd),
      withLatestFrom(
        this.cableFacade$.fetchedCable$,
        this.cableFacade$.regulation$,
        this.cableFacade$.fetchedProjectId$,
        this.cableFacade$.fetchedCableId$
      ),
      switchMap(([, cable, reg, projectId, cableId]) => {
        let cdCalculationRequest: CdCalculationRequest = {
          depthOfLay: cable?.inGroundProperties?.depthOfLay!,
          regulatoryAuthority: convertRegulationToRegAuth(reg), //TODO: Replace with Regulation?
          cableTypeId: cable?.cableType?.id!,
          installationMethodId: cable?.installationMethod?.id!,
          connectionType: cable?.connectionType!,
          cableSizeId: cable?.size?.id!,
          isCableSizeAuto: cable?.size?.isAuto!,
        };

        return this.cableService$.getCalculatedCd(cdCalculationRequest!).pipe(
          mergeMap((response: number | undefined) => {
            const calculatedCdAction = CableActions.getCalculatedCdSuccess({ calculatedCd: response });

            if (this.applyService.applyAfterChangeState) {
              this.applyService.applyAfterChangeState = false;
              const applyChangesAction = CableActions.applyCableChanges({
                projectId: projectId,
                cableId: cableId,
                cable: {
                  ...cable,
                  inGroundProperties: {
                    ...cable?.inGroundProperties,
                    depthOfLay: cdCalculationRequest.depthOfLay,
                  },
                },
              });
              return [calculatedCdAction, applyChangesAction];
            }

            return [calculatedCdAction];
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(CableActions.getCalculatedCdFailure({ error }));
          })
        );
      })
    )
  );

  callCableActionsGetCalculatedCs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.setSoilThermalResistivity),
      switchMap((action) => [CableActions.getCalculatedCs()])
    )
  );

  getCalculatedCs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getCalculatedCs),
      withLatestFrom(this.cableFacade$.fetchedCable$),
      withLatestFrom(this.cableFacade$.regulation$),
      switchMap(([[action, cable], reg]) => {
        let csCalculationRequest = {} as CsCalculationRequest;
        csCalculationRequest = {
          thermalResistivity: cable?.inGroundProperties?.soilThermalResistivity!,
          regulatoryAuthority: convertRegulationToRegAuth(reg), //TODO: Replace with Regulation?
          cableTypeId: cable?.cableType?.id!,
          installationMethodId: cable?.installationMethod?.id!,
          connectionType: cable?.connectionType!,
          cableSizeId: cable?.size?.id!,
          isCableSizeAuto: cable?.size?.isAuto!,
        };

        return this.cableService$.getCalculatedCs(csCalculationRequest!).pipe(
          map((response: number | undefined) => {
            return CableActions.getCalculatedCsSuccess({ calculatedCs: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(CableActions.getCalculatedCsFailure({ error }));
          })
        );
      })
    )
  );

  callCableActionsGetCalculatedCi$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.setDistance),
      switchMap((action) => [CableActions.getCalculatedCi()])
    )
  );

  setIndividualCpc$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CableActions.setIntegralCpc,
        CableActions.setSeparateCpc,
        CableActions.setArmouredCpc,
        CableActions.setEarthCpc,
        CableActions.setSheathedCpc,
        CableActions.setMetallicConduitCpc,
        CableActions.setMetallicTrunkingCpc
      ),
      withLatestFrom(this.cableFacade$.cpc$),
      withLatestFrom(this.cableFacade$.cpcOpts$),
      switchMap(([[action, cpc], cpcOpts]) => [
        CableActions.cpcChecked({
          isCpcChecked:
            !this.cableFacade$.isSepAndIntChecked(cpc!, cpcOpts!) && !this.cableFacade$.areNoneChecked(cpc!, cpcOpts!),
        }),
      ])
    )
  );

  getCalculatedCi$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getCalculatedCi),
      withLatestFrom(this.cableFacade$.fetchedCable$),
      switchMap(([action, cable]) => {
        let ciCalculationRequest = {} as CiCalculationRequest;
        ciCalculationRequest = {
          distance: cable?.thermalInsulation?.distance!,
        };

        return this.cableService$.getCalculatedCi(ciCalculationRequest!).pipe(
          map((response: number | undefined) => {
            return CableActions.getCalculatedCiSuccess({ calculatedCi: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(CableActions.getCalculatedCiFailure({ error }));
          })
        );
      })
    )
  );

  callCableActionsGetCalculatedCa$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.setTemperature),
      switchMap((action) => [CableActions.getCalculatedCa()])
    )
  );

  getCalculatedCa$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.getCalculatedCa),
      withLatestFrom(
        this.cableFacade$.fetchedCable$,
        this.cableFacade$.fetchedProjectId$,
        this.cableFacade$.fetchedCableThermalSettingsOptions$,
        this.cableFacade$.regulation$
      ),
      switchMap(([, cable, projectId, options, reg]) => {
        let request: any;
        request = {
          regulatoryAuthority: convertRegulationToRegAuth(reg),
          cableTypeId: cable?.cableType?.id as number,
          connectionType: cable?.connectionType,
          installationMethodId: cable?.installationMethod?.id,
          temperature: cable?.cableThermalSettings?.temperature as number,
        };

        if (options?.isInGround) {
          return this.cableService$.getCalculatedCtg(request).pipe(
            mergeMap((response: number | undefined) => {
              const calculatedCaAction = CableActions.getCalculatedCaSuccess({ calculatedCa: response });

              if (this.applyService.applyAfterChangeState) {
                this.applyService.applyAfterChangeState = false;
                const applyChangesAction = CableActions.applyCableChanges({
                  projectId: projectId,
                  cableId: cable.id,
                  cable: {
                    ...cable,
                    cableThermalSettings: {
                      ...cable?.cableThermalSettings,
                      temperature: request.temperature,
                    },
                  },
                });
                return [calculatedCaAction, applyChangesAction];
              }

              return [calculatedCaAction];
            }),
            catchError((error) => {
              console.log(error.error.errors);
              alert(error.message);
              return of(CableActions.getCalculatedCaFailure({ error }));
            })
          );
        } else {
          return this.cableService$.getCalculatedCa(request).pipe(
            mergeMap((response: number | undefined) => {
              const calculatedCaAction = CableActions.getCalculatedCaSuccess({ calculatedCa: response });

              if (this.applyService.applyAfterChangeState) {
                this.applyService.applyAfterChangeState = false;
                const applyChangesAction = CableActions.applyCableChanges({
                  projectId: projectId,
                  cableId: cable.id,
                  cable: {
                    ...cable,
                    cableThermalSettings: {
                      ...cable?.cableThermalSettings,
                      temperature: request.temperature,
                    },
                  },
                });
                return [calculatedCaAction, applyChangesAction];
              }

              return [calculatedCaAction];
            }),
            catchError((error) => {
              console.log(error.error.errors);
              alert(error.message);
              return of(CableActions.getCalculatedCaFailure({ error }));
            })
          );
        }
      })
    )
  );
}

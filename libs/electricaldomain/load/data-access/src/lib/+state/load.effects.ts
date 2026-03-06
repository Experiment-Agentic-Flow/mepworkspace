import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { take } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';

import { EMPTY, of } from 'rxjs';
import * as LoadActions from './load.actions';

import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { getClientApplicationName } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { LoadService } from '../services/load.services';
import { LoadFacade } from './load.facade';
import {
  CalculateCurrentRequest,
  CalculateTruePowerRequest,
  GetIs30mARcdRequiredRequest,
  GetIsAfddRequiredRequest,
  LoadEntity,
} from './load.models';
import { EVENT_ED_APPLY_BUTTON_PRESSED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Injectable()
export class LoadEffects {
  private actions$ = inject(Actions);
  private loadService$ = inject(LoadService);
  private loadFacade$ = inject(LoadFacade);
  private webViewService = inject(WebViewService);
  private applyService = inject(ApplyStateService);
  private uiConfigReaderService = inject(UiConfigReaderService);
  private aptrinsicService = inject(AptrinsicService);

  getLoadOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.getLoadOptions),
      switchMap(({ projectId, loadId }) =>
        this.loadService$.getLoadOptions(projectId, loadId).pipe(
          map((response: LoadEntity) =>
            LoadActions.getLoadOptionsSuccess({
              projectId: projectId,
              loadId: loadId,
              load: response,
            })
          ),
          catchError((error) => {
            console.error('Error', error);
            return of(LoadActions.getLoadOptionsFailure({ error }));
          })
        )
      )
    )
  );

  getLoadOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.updateLoadOptions),
      switchMap((action) => {
        return this.loadService$
          .getLoadOptionsWithCurrentState(action.projectId, action.loadId, action.load, action.loadTypeChanged)
          .pipe(
            map((response: LoadEntity) => LoadActions.updateLoadOptionsSuccess({ load: response })),
            catchError((error) => {
              console.log(error);
              return of(LoadActions.updateLoadOptionsFailure({ error }));
            })
          );
      })
    )
  );

  applyLoadChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.applyLoadChanges),
      switchMap((action) => {
        return this.loadService$.applyLoadChanges(action.projectId, action.loadId, action.load).pipe(
          map((response: ApplyResponse) => {
            const aptrinsicParams = {
              AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
              Activity: 'Apply command has been called for load',
              ComponentId: action.loadId,
              ComponentType: 'Load',
            };
            this.aptrinsicService.aptrinsicTrack(EVENT_ED_APPLY_BUTTON_PRESSED, aptrinsicParams);
            return LoadActions.applyLoadChangesSuccess({ applyResponse: response });
          }),
          catchError((error) => {
            console.log(error);
            return of(LoadActions.applyLoadChangesFailure({ error }));
          })
        );
      })
    )
  );

  applyLoadChangesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.applyLoadChangesSuccess),
      switchMap((action) => {
        return of(LoadActions.emitLoadTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
      })
    )
  );

  emitCableTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.emitLoadTriggeredEvents),
      switchMap((action) => {
        this.webViewService.postMessage({
          type: 'eventsTriggered',
          data: {
            eventIds: action.eventIds,
          },
        });
        return of(LoadActions.emitLoadTriggeredEventsSuccess());
      })
    )
  );

  callLoadActionsUpdateLoadOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.setConnectionType, LoadActions.setUseGlobalLimit),
      withLatestFrom(this.loadFacade$.fetchedProjectId$),
      withLatestFrom(this.loadFacade$.fetchedLoadId$),
      withLatestFrom(this.loadFacade$.fetchedLoad$),
      switchMap(([[[action, projectId], loadId], load]) => [
        LoadActions.updateLoadOptions({ projectId: projectId!, loadId: loadId!, load: load!, loadTypeChanged: false }),
      ])
    )
  );

  callLoadActionsUpdateLoadOptionsWhenLoadTypeChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.setLoadTypeId),
      withLatestFrom(this.loadFacade$.fetchedProjectId$),
      withLatestFrom(this.loadFacade$.fetchedLoadId$),
      withLatestFrom(this.loadFacade$.fetchedLoad$),
      switchMap(([[[action, projectId], loadId], load]) => [
        LoadActions.updateLoadOptions({ projectId: projectId!, loadId: loadId!, load: load!, loadTypeChanged: true }),
      ])
    )
  );

  callLoadActionsGetIs30mARcdRequired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        LoadActions.setLoadTypeIsDomesticLighting,
        LoadActions.setLoadTypeSocketIsForSpecificEquipment,
        LoadActions.setLoadTypeSocketUsedByInstructedOrSkilledPerson,
        LoadActions.setLoadTypeSocketUsedUnderSupervision,
        LoadActions.setLoadTypeSocketNotInDwelling
      ),
      switchMap((action) => [LoadActions.getIs30mARcdRequired()])
    )
  );

  getIs30mARcdRequired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.getIs30mARcdRequired),
      withLatestFrom(this.loadFacade$.fetchedLoad$),
      withLatestFrom(this.loadFacade$.fetchedRegulation$),
      switchMap(([[action, load], regulation]) => {
        let getIs30mARcdRequiredRequest = {} as GetIs30mARcdRequiredRequest;

        // console.log("regulation: " + regulation!);
        // console.log("loadTypeId: " + load?.loadType?.id!);
        // console.log("isDomesticLighting: " + load?.loadType?.isDomesticLighting!);
        // console.log("socketIsForSpecificEquipment: " + load?.loadType?.socketIsForSpecificEquipment!);
        // console.log("socketUsedByInstructedOrSkilledPerson: " + load?.loadType?.socketUsedByInstructedOrSkilledPerson!);
        // console.log("socketUsedUnderSupervision: " + load?.loadType?.socketUsedUnderSupervision!);
        // console.log("socketNotInDwelling: " + load?.loadType?.socketNotInDwelling!);

        getIs30mARcdRequiredRequest = {
          regulation: regulation!,
          loadTypeId: load?.loadType?.id!,
          isDomesticLighting: load?.loadType?.isDomesticLighting!,
          socketIsForSpecificEquipment: load?.loadType?.socketIsForSpecificEquipment!,
          socketUsedByInstructedOrSkilledPerson: load?.loadType?.socketUsedByInstructedOrSkilledPerson!,
          socketUsedUnderSupervision: load?.loadType?.socketUsedUnderSupervision!,
          socketNotInDwelling: load?.loadType?.socketNotInDwelling!,
        };

        return this.loadService$.getIs30mARcdRequired(getIs30mARcdRequiredRequest!).pipe(
          map((response: boolean | null | undefined) => {
            // console.log("response: " + response);
            return LoadActions.getIs30mARcdRequiredSuccess({ is30mARcdRequired: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(LoadActions.getIs30mARcdRequiredFailure({ error }));
          })
        );
      })
    )
  );

  calculateTruePower$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(LoadActions.calculateTruePower),
      withLatestFrom(
        this.loadFacade$.fetchedProjectId$,
        this.loadFacade$.fetchedLoadId$,
        this.loadFacade$.fetchedLoad$,
        this.loadFacade$.truePowerOptions$
      ),
      switchMap(([, projectId, loadId, load, truePowerOptions]) => {
        let calculateTruePowerRequest = {} as CalculateTruePowerRequest;

        calculateTruePowerRequest = {
          current: load?.loading?.current!,
          powerFactor: load?.loading?.powerFactor!,
          connectionType: load?.connectionType!,
          nominalVoltage: truePowerOptions?.voltage!,
        };

        return this.loadService$.calculateTruePower(calculateTruePowerRequest).pipe(
          mergeMap((response: number | undefined) => {
            //console.log('New true power will be ' + response);
            if (this.applyService.applyAfterChangeState) {
              this.applyService.applyAfterChangeState = false;
              return [
                LoadActions.calculateTruePowerSuccess({ truePower: response! }),
                LoadActions.applyLoadChanges({
                  projectId: projectId!,
                  loadId: loadId!,
                  load: {
                    ...load,
                    loading: {
                      ...load?.loading,
                      current: calculateTruePowerRequest.current,
                      powerFactor: calculateTruePowerRequest.powerFactor,
                      thirdHarmonic: load?.loading?.thirdHarmonic ? load?.loading?.thirdHarmonic : 0,
                    },
                  },
                }),
              ];
            }
            return [LoadActions.calculateTruePowerSuccess({ truePower: response! })];
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(LoadActions.calculateTruePowerFailure({ error }));
          })
        );
      })
    );
  });

  setCurrent$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(LoadActions.setCurrent),
      withLatestFrom(this.loadFacade$.truePowerOptions$),
      switchMap(([, truePowerOptions]) => {
        return truePowerOptions?.voltage !== 0 ? of(LoadActions.calculateTruePower()) : EMPTY;
      })
    );
  });

  setPowerFactor$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(LoadActions.setPowerFactor),
      withLatestFrom(this.loadFacade$.truePowerOptions$),
      switchMap(([, truePowerOptions]) => {
        return truePowerOptions?.voltage !== 0 ? of(LoadActions.calculateTruePower()) : EMPTY;
      })
    );
  });

  setTruePowerSuccess$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(LoadActions.setTruePower),
      switchMap(() => [LoadActions.calculateCurrent()])
    );
  });

  calculateCurrent$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(LoadActions.calculateCurrent),
      withLatestFrom(
        this.loadFacade$.fetchedLoad$,
        this.loadFacade$.truePowerOptions$,
        this.loadFacade$.fetchedProjectId$,
        this.loadFacade$.fetchedLoadId$
      ),
      switchMap(([, load, truePowerOpts, projectId, loadId]) => {
        let calculateCurrentRequest = {} as CalculateCurrentRequest;

        calculateCurrentRequest = {
          truePower: truePowerOpts?.calculatedTruePower!,
          powerFactor: load?.loading?.powerFactor!,
          connectionType: load?.connectionType!,
          nominalVoltage: truePowerOpts?.voltage!,
        };

        //console.log('calculate current voltage' + calculateCurrentRequest.nominalVoltage);
        //console.log('calculate current phase' + calculateCurrentRequest.phase);
        //console.log('calculate current power factor' + calculateCurrentRequest.powerFactor);
        //console.log('calculate current true power' + calculateCurrentRequest.truePower);
        return this.loadService$.calculateCurrent(calculateCurrentRequest).pipe(
          mergeMap((response: number | undefined) => {
            //console.log('New current will be ' + response);
            if (this.applyService.applyAfterChangeState) {
              this.applyService.applyAfterChangeState = false;
              return [
                LoadActions.calculateCurrentSuccess({ current: response! }),
                LoadActions.applyLoadChanges({
                  projectId: projectId!,
                  loadId: loadId!,
                  load: {
                    ...load,
                    loading: {
                      ...load?.loading,
                      current: response!,
                      powerFactor: calculateCurrentRequest.powerFactor,
                      thirdHarmonic: load?.loading?.thirdHarmonic ? load?.loading?.thirdHarmonic : 0,
                    },
                  },
                }),
              ];
            }
            return [LoadActions.calculateCurrentSuccess({ current: response! })];
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(LoadActions.calculateCurrentFailure({ error }));
          })
        );
      })
    );
  });

  callLoadActionsGetIsAfddRequired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.setLoadTypeInstalledInLocationWhichRequiresAfdd),
      switchMap((action) => [LoadActions.getIsAfddRequired()])
    )
  );

  getIsAfddRequired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.getIsAfddRequired),
      withLatestFrom(this.loadFacade$.fetchedLoad$),
      withLatestFrom(this.loadFacade$.fetchedRegulation$),
      switchMap(([[action, load], regulation]) => {
        let getIsAfddRequiredRequest = {} as GetIsAfddRequiredRequest;

        // console.log("regulation: " + regulation!);
        // console.log("loadTypeId: " + load?.loadType?.id!);
        // console.log("installedInLocationWhichRequiresAfdd: " + load?.loadType?.installedInLocationWhichRequiresAfdd!);

        getIsAfddRequiredRequest = {
          regulation: regulation!,
          loadTypeId: load?.loadType?.id!,
          installedInLocationWhichRequiresAfdd: load?.loadType?.installedInLocationWhichRequiresAfdd!,
        };

        return this.loadService$.getIsAfddRequired(getIsAfddRequiredRequest!).pipe(
          map((response: boolean | null | undefined) => {
            // console.log("response: " + response);
            return LoadActions.getIsAfddRequiredSuccess({ isAfddRequired: response });
          }),
          catchError((error) => {
            console.log(error.error.errors);
            alert(error.message);
            return of(LoadActions.getIsAfddRequiredFailure({ error }));
          })
        );
      })
    )
  );

  // Set design current after load type id changes (waits for updateLoadOptionsSuccess and uses its payload)
  preferredDesignCurrentOnLoadTypeChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.setLoadTypeId),
      map((a) => a.id),
      filter((id): id is number => id != null),
      switchMap((expectedId) =>
        this.actions$.pipe(
          ofType(LoadActions.updateLoadOptionsSuccess),
          filter((a) => a.load.currentState?.loadType?.id === expectedId),
          map((a) => a.load.options?.loadType?.preferredLoadCurrent),
          filter((preferredLoadCurrent): preferredLoadCurrent is number => preferredLoadCurrent != null),
          withLatestFrom(this.loadFacade$.fetchedLoad$),
          filter(([preferredLoadCurrent, load]) => load?.loading?.current !== preferredLoadCurrent),
          map(([preferredLoadCurrent]) => LoadActions.setCurrent({ current: preferredLoadCurrent })),
          take(1)
        )
      )
    )
  );
}

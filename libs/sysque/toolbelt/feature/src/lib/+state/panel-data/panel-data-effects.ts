import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { concatAll, concatMap, map, mergeMap } from 'rxjs/operators';

import {
  ChangeApplyPanelDialogSize,
  ChangeApplyPanelDialogSizeSuccess,
  InitializeCircuitData,
  InitializeCircuitDataSuccess,
  InitializePanelData,
  InitializePanelDataSuccess,
  InitializeProjectData,
  InitializeProjectDataSuccess,
  ValidatePanelCircuitData,
  ValidatePanelCircuitDataSuccess,
  ApplyPanelDataSuccess,
  ApplyPanelData
} from './panel-data-actions';

@Injectable()
export class ApplyPanelDataEffects {
 
  constructor(private readonly actions$: Actions, private panelService: PanelDataService) { }

  initializeProject$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeProjectData),
      mergeMap(() =>
        this.panelService.getProjectData().pipe(map((data) => InitializeProjectDataSuccess({ projectList: data })))
      )
    );
  });

  initializePanel$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializePanelData),
      concatMap((action) =>
        this.panelService.getPanelData(action.projectName,action.initialize).pipe(map((data) => InitializePanelDataSuccess({ panelList: data })))
      )
    );
  });

  initializeCircuit$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeCircuitData),
      concatMap((action) =>
        this.panelService.getCircuitData(action.projectName,action.panelName).pipe(map((data) => InitializeCircuitDataSuccess({ circuitList: data })))
      )
    );
  });

   validatePanelData$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ValidatePanelCircuitData),
      mergeMap(() =>
        this.panelService.validatePanelCircuitData().pipe(map((data) => ValidatePanelCircuitDataSuccess({response:data})))
      )
    );
   });

   changeDialogDimensions$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ChangeApplyPanelDialogSize),
      concatMap((action) =>
        this.panelService.changeDialogDimensions(action.height).pipe(map((data) => data && ChangeApplyPanelDialogSizeSuccess({ response: data })))
      )
    );
  });

  applyPanelData$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(this.applyPanelData$),
      concatMap((action) =>
        this.panelService.ApplyPanelData(action.item).pipe(map((data) => ApplyPanelDataSuccess({response:data})))
      )
    );
   });
}
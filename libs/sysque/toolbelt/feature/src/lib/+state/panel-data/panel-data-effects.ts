import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { concatMap, map, mergeMap } from 'rxjs/operators';

import {
  InitializeCircuitData,
  InitializeCircuitDataSuccess,
  InitializePanelData,
  InitializePanelDataSuccess,
  InitializeProjectData,
  InitializeProjectDataSuccess,
} from './panel-data-actions';

@Injectable()
export class ApplyPanelDataEffects {
  constructor(private readonly actions$: Actions, private panelService: PanelDataService) {}

  initializeProject$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeProjectData),
      mergeMap((action) =>
        this.panelService.getProjectData().pipe(map((data) => InitializeProjectDataSuccess({ projectList: data })))
      )
    );
  });

  initializePanel$ = createEffect(() => {
     return this.actions$.pipe(
      ofType(InitializePanelData),
      mergeMap((action) =>
        this.panelService.getPanelData().pipe(map((data) => InitializePanelDataSuccess({ panelList: data })))
      )
    );
  });

  initializeCircuit$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeCircuitData),
      mergeMap((action) =>
        this.panelService.getCircuitData().pipe(map((data) => InitializeCircuitDataSuccess({ circuitList: data })))
      )
    );
  });
}

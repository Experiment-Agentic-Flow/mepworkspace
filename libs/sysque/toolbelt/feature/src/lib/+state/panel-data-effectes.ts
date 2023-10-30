import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PanelDataService } from '../../../../utils/src/lib/panel-data.service';
import { concatMap, map, mergeMap } from 'rxjs/operators';


import { InitializeCircuitData, InitializeCircuitDataSuccess, InitializePanelData, InitializePanelDataSuccess, InitializeProjectData, InitializeProjectDataSuccess } from './panel-data-actions';


@Injectable()
export class ApplyPanelDataEffects {

    constructor(private readonly actions$: Actions, private panelService: PanelDataService) { }

    initializeProject$ = createEffect(() => {

        return this.actions$.pipe(
            ofType(InitializeProjectData),
            mergeMap((action) =>
                this.panelService.getprojectdata().pipe
                    (map((data) => InitializeProjectDataSuccess({ projectList: data }))))

        );
    });

    initializePanel$ = createEffect(() => {
        debugger;
        return this.actions$.pipe(
            ofType(InitializePanelData),
            mergeMap((action) =>
                this.panelService.getpaneldata().pipe(
                    map((data) => InitializePanelDataSuccess({ panelList: data })))
            )
        )

    });

    initializeCicuit$=createEffect(()=>
    {
    return this.actions$.pipe(
        ofType(InitializeCircuitData),
        mergeMap((action)=>
        this.panelService.getcircuitdata().pipe(
            map((data)=>InitializeCircuitDataSuccess({circuitList:data})))
    )

    )});
};

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PanelDataService } from '../../../../utils/src/lib/panel-data.service';
import { concatMap, map, mergeMap } from 'rxjs/operators';


import {InitializeProjectData, InitializeProjectDataSuccess } from './panel-data-actions';


@Injectable()
export class ApplyPanelDataEffects {
    
    constructor(private readonly actions$: Actions, private panelService: PanelDataService) { }
    initializeProject$ = createEffect(() => {
        debugger;
        return this.actions$.pipe(
            ofType(InitializeProjectData),
            mergeMap((action) =>
                this.panelService.getprojectdata().pipe
                (map((data) => InitializeProjectDataSuccess({projectList: data}))))
            
        );
    });
};

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { PanelDataService } from '../components/workspace/apply-panel-data/panel-data.service';
import { concatMap, map } from 'rxjs/operators';


import { InitializePanelData, InitializeProjectData } from './panel-data-actions';


@Injectable()
export class ApplyPanelDataEffects {
    constructor(private readonly actions$: Actions, private panelService: PanelDataService) { }
    initializeProject$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(InitializeProjectData),
            concatMap((action) =>
                this.panelService.getprojectdata().pipe(map((data) => InitializePanelData({ projectList: data })))),
        );
    });
};

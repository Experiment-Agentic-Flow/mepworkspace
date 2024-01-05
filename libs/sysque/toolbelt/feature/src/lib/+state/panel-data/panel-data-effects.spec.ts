/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from "rxjs";
import { ApplyPanelDataEffects } from "./panel-data-effects";
import { PanelDataService } from "../../../../../utils/src/lib/sysque-backend/panel-data.service";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { provideMockStore } from "@ngrx/store/testing";
import { InitialPanelDataState } from "./panel-data-reducer";
import { InitializeCircuitData, InitializeCircuitDataSuccess, InitializePanelData, InitializePanelDataSuccess, InitializeProjectData, InitializeProjectDataSuccess } from "./panel-data-actions";

describe('ApplyPanelDataEffects', () => {
    let actions$: Observable<any>;
    let effects: ApplyPanelDataEffects;
    const panelDataService = <PanelDataService>{};
    panelDataService.getProjectData = jest.fn(() => of([{ project: "project1", id: 1 }]));
    panelDataService.getPanelData = jest.fn(() => of([{ project: "project1", panel: "panel1", id: 1 }]));
    panelDataService.getCircuitData = jest.fn(() => of([{ project: "project1", panel: "panel1", circuitName: "circuit1", isChecked: false, id: 1 }]));

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                ApplyPanelDataEffects,
                provideMockActions(() => actions$),
                {
                    provide: PanelDataService,
                    useValue: panelDataService,
                },
                provideMockStore({ initialState: InitialPanelDataState }),
            ],
        });

        effects = TestBed.inject(ApplyPanelDataEffects);
    });

    it('should be created', () => {
        expect(effects).toBeTruthy();
    });

    it('should dispatch InitializeProjectDataSuccess when InitializeProjectData action is dispatched', () => {
        const mockData = [{ project: "project1", id: 1 }];
        panelDataService.getProjectData = jest.fn(() => of(mockData));
        actions$ = of(InitializeProjectData);

        effects.initializeProject$.subscribe(action => {
            expect(action).toEqual(InitializeProjectDataSuccess({ projectList: mockData }));
        });
    });

    it('should dispatch InitializePanelDataSuccess when InitializePanelData action is dispatched', () => {
        const mockData = [{ project: "project1", panel: "panel1", id: 1 }];
        panelDataService.getPanelData = jest.fn(() => of(mockData));
        actions$ = of(InitializePanelData);

        effects.initializePanel$.subscribe(action => {
            expect(action).toEqual(InitializePanelDataSuccess({ panelList: mockData }));
        });
    });

    it('should dispatch InitializeCircuitDataSuccess when InitializeCircuitData action is dispatched', () => {
        const mockData = [{ project: "project1", panel: "panel1", circuitName: "circuit1", isChecked: false, id: 1 }];
        panelDataService.getCircuitData = jest.fn(() => of(mockData));
        actions$ = of(InitializeCircuitData);

        effects.initializeCircuit$.subscribe(action => {
            expect(action).toEqual(InitializeCircuitDataSuccess({ circuitList: mockData }));
        });
    });
});
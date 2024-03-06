/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { ApplyPanelDataEffects } from './panel-data-effects';
import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { InitialPanelDataState } from './panel-data-reducer';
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
} from './panel-data-actions';
import { PanelCircuitDataReturnCodes } from '../../models/panelcircuitdata-return-codes';
import { ProjectList } from '../../models/paneldata-info';

describe('ApplyPanelDataEffects', () => {
    let actions$: Observable<any>;
    let effects: ApplyPanelDataEffects;
    const panelDataService = <PanelDataService>{};
    panelDataService.getProjectData = jest.fn(() => of([{ projectName: 'project1', id: 1 }]));
    panelDataService.getPanelData = jest.fn(() => of([{ panelName: 'panel1', id: 1 }]));
    panelDataService.getCircuitData = jest.fn(() => of([{ circuitName: 'circuit1', isSelected: false, id: 1 }]));
    panelDataService.changeDialogDimensions = jest.fn(() => of('ok'));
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
        const mockData: ProjectList[] = [{ projectName: 'project1', id: 1 }];
        panelDataService.getProjectData = jest.fn(() => of(mockData));
        actions$ = of(InitializeProjectData);

        effects.initializeProject$.subscribe((action) => {
            expect(action).toEqual(InitializeProjectDataSuccess({ projectList: mockData }));
        });
    });

    it('should dispatch InitializePanelDataSuccess when InitializePanelData action is dispatched', () => {
        const mockData = [{ panelName: 'panel1', id: 1 }];
        panelDataService.getPanelData = jest.fn(() => of(mockData));
        actions$ = of(InitializePanelData);

        effects.initializePanel$.subscribe((action) => {
            expect(action).toEqual(InitializePanelDataSuccess({ panelList: mockData }));
        });
    });

    it('should dispatch InitializeCircuitDataSuccess when InitializeCircuitData action is dispatched', () => {
        const mockData = [{ circuitName: 'circuit1', isSelected: false, id: 1 }];
        panelDataService.getCircuitData = jest.fn(() => of(mockData));
        actions$ = of(InitializeCircuitData);

        effects.initializeCircuit$.subscribe((action) => {
            expect(action).toEqual(InitializeCircuitDataSuccess({ circuitList: mockData }));
        });
    });

    it('should dispatch ValidateSelectionSuccess action on successful ValidateSelection action', () => {
        panelDataService.validatePanelCircuitData = jest.fn(() => of( PanelCircuitDataReturnCodes.ValidSelection ));
        actions$ = of(ValidatePanelCircuitData());
        effects.validatePanelData$.subscribe((res) => {
            expect(res).toEqual(ValidatePanelCircuitDataSuccess({ response: PanelCircuitDataReturnCodes.ValidSelection }));
        });
    });

    it('should dispatch ChangeApplyPanelDialogSizeSuccess when ChangeApplyPanelDialogSize action is dispatched', () => {
        actions$ = of(ChangeApplyPanelDialogSize({ height: 100 }));
        const spy = jest.spyOn(panelDataService, 'changeDialogDimensions');
        effects.changeDialogDimensions$.subscribe((res) => {
            expect(res).toEqual(ChangeApplyPanelDialogSizeSuccess({ response: 'ok' }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });
});

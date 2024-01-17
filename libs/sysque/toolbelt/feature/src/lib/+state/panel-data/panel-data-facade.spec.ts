/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PanelDataFacade } from './panel-data-facade';
import { ApplyPanelDataState } from './panel-data-reducer';
import { TestBed } from '@angular/core/testing';
import { ChangeApplyPanelDialogSize, InitializeCircuitData, InitializePanelData, InitializeProjectData, ValidatePanelCircuitData } from './panel-data-actions';
import { selectApplyPanelDataState, selectCircuitList, selectPanelList, selectProjectList, selectValidElementSelection } from './panel-data-selector';
import { PanelCircuitDataReturnCodes } from '../../models/panelcircuitdata-return-codes';


describe('PanelDataFacade', () => {
    let facade: PanelDataFacade;
    let store: MockStore<ApplyPanelDataState>;
    let state: ApplyPanelDataState;
    const initialState = {
        projectList: [],
        panelList: [],
        circuitList: [],
        validSelection: PanelCircuitDataReturnCodes.ValidSelection,
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                PanelDataFacade,
                provideMockStore({ initialState })],
        });
        store = TestBed.inject(MockStore);

        facade = new PanelDataFacade(store);

        state = {
            projectList: [],
            panelList: [],
            circuitList: [],
            validSelection: PanelCircuitDataReturnCodes.ValidSelection,
        };
        store.setState(state);
    });

    it('should initialize project data', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        selectProjectList.projector(state);
        facade.initializeProjectData();
        expect(dispatch).toHaveBeenCalledWith(InitializeProjectData());
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should get panel data', () => {
        const projectName = 'test';
        const isPanelData=true;
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        store.select(selectPanelList());
        facade.getPanelData(projectName,true);
        expect(dispatch).toHaveBeenCalledWith(InitializePanelData({projectName: projectName, initialize: isPanelData}));
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should get circuit data', () => {
        const projectName = 'test';
        const panelName = 'test1';
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        store.select(selectCircuitList(projectName, panelName));
        facade.getCircuitData(projectName, panelName);
        expect(dispatch).toHaveBeenCalledWith(InitializeCircuitData({projectName: projectName, panelName: panelName}));
        expect(selectSpy).toHaveBeenCalled();
    });

       it('should validate the selection', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        selectApplyPanelDataState.projector(state);
        facade.validateSelection().subscribe(result => {
            expect(result).toBe(PanelCircuitDataReturnCodes.ValidSelection);
        });
        expect(dispatchSpy).toHaveBeenCalled();
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should dispatch ChangeApplyPanelDialogSize action on windowResize', () => {
        const height = 500;
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        facade.windowResize(height);
        expect(dispatchSpy).toHaveBeenCalledWith(ChangeApplyPanelDialogSize({ height: height }));
    });
});
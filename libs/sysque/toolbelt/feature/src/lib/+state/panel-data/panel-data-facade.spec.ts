/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PanelDataFacade } from './panel-data-facade';
import { ApplyPanelDataState } from './panel-data-reducer';
import { TestBed } from '@angular/core/testing';
import { InitializeCircuitData, InitializePanelData, InitializeProjectData } from './panel-data-actions';
import { selectCircuitList, selectPanelList, selectProjectList } from './panel-data-selector';

describe('PanelDataFacade', () => {
    let facade: PanelDataFacade;
    let store: MockStore<ApplyPanelDataState>;
    let state: ApplyPanelDataState;
    const initialState = {
        projectList: [],
        panelList: [],
        circuitList: [],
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
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        store.select(selectPanelList(projectName));
        facade.getPanelData(projectName);
        expect(dispatch).toHaveBeenCalledWith(InitializePanelData());
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should get circuit data', () => {
        const projectName = 'test';
        const panelName = 'test1';
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        store.select(selectCircuitList(projectName, panelName));
        facade.getCircuitData(projectName, panelName);
        expect(dispatch).toHaveBeenCalledWith(InitializeCircuitData());
        expect(selectSpy).toHaveBeenCalled();
    });
});
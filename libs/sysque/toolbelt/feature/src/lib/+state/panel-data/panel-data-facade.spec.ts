/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PanelDataFacade } from './panel-data-facade';
import { ApplyPanelDataState } from './panel-data-reducer';
import { TestBed } from '@angular/core/testing';
import {
  ChangeApplyPanelDialogSize,
  InitializeCircuitData,
  InitializePanelData,
  InitializeProjectData,
} from './panel-data-actions';
import {
  selectApplyPanelDataState,
  selectCircuitList,
  selectPanelList,
  selectProjectList,
} from './panel-data-selector';
import { PanelCircuitDataReturnCodes } from '../../models/panel-circuit-data-return-codes';
import { of } from 'rxjs';
import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { ReceiveMessageHandler } from "@mep/web-browser-bridge";

describe('PanelDataFacade', () => {
  let facade: PanelDataFacade;
  let store: MockStore<ApplyPanelDataState>;
  const panelService = <PanelDataService>{};
  const localStorage = <LocalStorageService>{};
  let state: ApplyPanelDataState;
  let messageService: ReceiveMessageHandler;
  const initialState = {
    projectList: [],
    panelList: [],
    circuitList: [],
    validSelection: PanelCircuitDataReturnCodes.ValidSelection,
    height: 0,
  };

  beforeEach(() => {
    panelService.OnCloseWindow = jest.fn(() => of(true));
    panelService.OnCloseWindow = jest.fn(() => of(true));
    panelService.onShowWindow = jest.fn(() => of(true)),
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    localStorage.updateStorage = jest.fn();
    TestBed.configureTestingModule({
      imports: [],
      providers: [PanelDataFacade, provideMockStore({ initialState })],
    });
    store = TestBed.inject(MockStore);
    messageService = TestBed.inject(ReceiveMessageHandler);
    facade = new PanelDataFacade(store, panelService, messageService, localStorage);

    state = {
      projectList: [],
      panelList: [],
      circuitList: [],
      validSelection: PanelCircuitDataReturnCodes.ValidSelection,
      height: 0,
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
    const isPanelData = true;
    const dispatch = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    store.select(selectPanelList());
    facade.getPanelData(projectName, true);
    expect(dispatch).toHaveBeenCalledWith(InitializePanelData({ projectName: projectName, initialize: isPanelData }));
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should get circuit data', () => {
    const projectName = 'test';
    const panelName = 'test1';
    const dispatch = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    store.select(selectCircuitList(projectName, panelName));
    facade.getCircuitData(projectName, panelName);
    expect(dispatch).toHaveBeenCalledWith(InitializeCircuitData({ projectName: projectName, panelName: panelName }));
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should validate the selection', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectApplyPanelDataState.projector(state);
    facade.validateSelection().subscribe((result) => {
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

  it('should dispatch show window when is called', () => {
    const spy = jest.spyOn(panelService, 'onShowWindow');
    facade.showWindow();
    expect(spy).toHaveBeenCalled();
  });
});

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PanelDataFacade } from './panel-data-facade';
import { ApplyPanelDataState } from './panel-data-reducer';
import { TestBed } from '@angular/core/testing';
import {
  ChangeApplyPanelDialogSize,
} from './panel-data-actions';
import {
  selectApplyPanelDataState,
} from './panel-data-selector';
import { PanelCircuitDataReturnCodes } from '../../models/panel-circuit-data-return-codes';
import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { CircuitList } from '../../models/paneldata-info';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-item';
import { of } from 'rxjs';

describe('PanelDataFacade', () => {
  let facade: PanelDataFacade;
  let store: MockStore<ApplyPanelDataState>;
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
  let panelServiceMock = <PanelDataService>(<unknown>{
    OnCloseWindow: jest.fn().mockReturnValue(true),
    getPanelData: jest.fn().mockResolvedValue(['Panel 1', 'Panel 2', 'Panel 3']),
    getProjectData: jest.fn().mockResolvedValue(['Project 1', 'Project 2', 'Project 3']),
    getCircuitData: jest.fn().mockResolvedValue([
      { circuitName: 'Circuit 1', isSelected: true },
      { circuitName: 'Circuit 2', isSelected: false },
      { circuitName: 'Circuit 3', isSelected: true },
    ]),
    ApplyPanelData: jest.fn().mockReturnValue(of(PanelCircuitDataReturnCodes.ValidSelection)),
  });

  beforeEach(() => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    localStorage.updateStorage = jest.fn();
    TestBed.configureTestingModule({
      providers: [
        PanelDataFacade,
        provideMockStore({ initialState }),
        { provide: PanelDataService, useValue: panelServiceMock },
      ],
    });
    store = TestBed.inject(MockStore);
    messageService = TestBed.inject(ReceiveMessageHandler);
    facade = new PanelDataFacade(store, panelServiceMock, messageService, localStorage);

    state = {
      projectList: [],
      panelList: [],
      circuitList: [],
      validSelection: PanelCircuitDataReturnCodes.ValidSelection,
      height: 0,
    };
    store.setState(state);
  });

  it('should initialize project data', async () => {
   const mockData = ['Project 1', 'Project 2', 'Project 3'];
    const result = await facade.initializeProjectData();
    expect(result).toEqual(mockData);
    expect(panelServiceMock.getProjectData).toHaveBeenCalled();
  });

  it('should get panel data', async () => {
    const projectName = 'testProject';
    const initialize = true;
    const mockData = ['Panel 1', 'Panel 2', 'Panel 3'];

    const result = await facade.getPanelData(projectName, initialize);

    expect(result).toEqual(mockData);
    expect(panelServiceMock.getPanelData).toHaveBeenCalledWith(projectName, initialize);
  
  });

  it('should get circuit data', async () => {
    const projectName = 'testProject';
    const panelName = 'testPanel';
    const mockData: CircuitList[] = [
      { circuitName: 'Circuit 1', isSelected: true },
      { circuitName: 'Circuit 2', isSelected: false },
      { circuitName: 'Circuit 3', isSelected: true },
    ];

    const result = await facade.getCircuitData(projectName, panelName);

    expect(result).toEqual(mockData);
    expect(panelServiceMock.getCircuitData).toHaveBeenCalledWith(projectName, panelName);
 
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

  it('should apply panel data', () => {
    const item: SelectedPanelDataItem = {
      selectedProjectName: '',
      selectedPanelName: '',
      selectedCircuitLists: [],
      selectedSystemName: '',
      selectedCategory: '',
      selectedWireFillSpec: ''
    };
    const mockResponse = PanelCircuitDataReturnCodes.ValidSelection;
    jest.spyOn(panelServiceMock, 'ApplyPanelData').mockReturnValue(of(mockResponse));

    facade.applyPanelData(item).subscribe((result) => {
      expect(result).toEqual(mockResponse);
    });

    expect(panelServiceMock.ApplyPanelData).toHaveBeenCalledWith(item);
  });

  it('should update local storage', () => {
    const key = 'testKey';
    const value = 'testValue';
    facade.localStorageUpdate(key, value);
    expect(localStorage.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should get item from local storage', () => {
    const key = 'testKey';
    const expectedValue = 'test';
    const result = facade.localStorageGetItem(key);
    expect(result).toBe(expectedValue);
    expect(localStorage.getStorage).toHaveBeenCalledWith(key);
  });

  it('should close the window', () => {
    const mockResponse = true;
    jest.spyOn(panelServiceMock, 'OnCloseWindow').mockReturnValue(of(mockResponse));

    facade.closeWindow().subscribe((result) => {
      expect(result).toBe(mockResponse);
    });

    expect(panelServiceMock.OnCloseWindow).toHaveBeenCalled();
  });
  
});

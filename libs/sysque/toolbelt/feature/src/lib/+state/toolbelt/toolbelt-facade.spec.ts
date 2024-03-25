/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store } from '@ngrx/store';
import { ToolbeltFacade } from './toolbelt-facade';
import { getProcessFittingStatus, sendPopupRoutingAction, updateOnlyFitting } from '../toolbelt.actions';
import { Observable, of } from 'rxjs';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { selectOnlyFitting, selectProcessFittStatus } from '../tool-belt.selector';
import { ToolBeltState } from '../tool-belt.reducer';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { BooleanObject } from '../../models/boolean-object';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ElectricalSettingsReturnCodes } from '../../models/electrical-settings-return-codes';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ApplyIdReceiveController } from '../../receive-controllers/apply-id-receive-controller';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ToolbeltFacade', () => {
  let facade: ToolbeltFacade;
  let store: MockStore<ToolBeltState>;
  let backendService: BackendService;
  let messageService: ReceiveMessageHandler;
  let actions$: Observable<any>;
  let localStorageService: LocalStorageService;
  let state: ToolBeltState;
  const initialState = {
    accordionGroups: [],
    systemInfo: [],
    categoryList: [],
    fittingsList: [],
    hangerSpecifications: [],
    sysquePopupConfig: undefined,
    addFittingMode: false,
    manageMode: true,
    curateSearchLastIndex: 0,
    hideGetMoreCurateSearchResult: true,
    rootPath: '',
    updateRootPath: '',
    treeViewItems: [],
    updatedTreeViewItem: new FittingTreeView(),
    projectList: [],
    wireFillList: [],
    varList: [],
    processStatus: { value: false } as BooleanObject,
    isCableTaryType: { value: false } as BooleanObject,
    dockablePanelList: [],
    circuitList: [],
    dockVariables: [false, false],
    isHangerUpdated: { value: false } as BooleanObject,
    isClearanceUpdated: { value: false } as BooleanObject,
    updatedIsOnlyFitting: { value: false } as BooleanObject,
    updated: { value: false } as BooleanObject,
  };
  beforeEach(() => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        
        ToolbeltFacade,
        provideMockActions(() => actions$),
                {
                    provide: ReceiveMessageHandler,
                    useValue: {
                        registerController: jest.fn(() => new ApplyIdReceiveController(localStorageService)),
                    }
                },
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        provideMockStore({ initialState }),
      ],
    });
    store = TestBed.inject(MockStore);
    messageService = TestBed.inject(ReceiveMessageHandler);
    facade = new ToolbeltFacade(store, backendService, localStorageService,messageService);

    state = {
      accordionGroups: [],
      systemInfo: [],
      categoryList: [],
      fittingsList: [],
      hangerSpecifications: [],
      sysquePopupConfig: undefined,
      addFittingMode: false,
      manageMode: true,
      curateSearchLastIndex: 0,
      hideGetMoreCurateSearchResult: true,
      rootPath: '',
      updateRootPath: '',
      treeViewItems: [],
      updatedTreeViewItem: new FittingTreeView(),
      projectList: [],
      wireFillList: [],
      varList: [],
      processStatus: { value: false } as BooleanObject,
      isCableTaryType: { value: false } as BooleanObject,
      dockablePanelList: [],
      circuitList: [],
      dockVariables: [false, false],
      isHangerUpdated: { value: false } as BooleanObject,
      isClearanceUpdated: { value: false } as BooleanObject,
      updatedIsOnlyFitting: { value: false } as BooleanObject,
      updated: { value: false } as BooleanObject,
      invalidShortcut: ElectricalSettingsReturnCodes.Success,
      configurationLocation: '',
      projects: [],
    };
    store.setState(state);
  });
  beforeEach(() => {
    backendService = {
      messageHandler: { sendRequest: jest.fn() },
      onShowWindow: jest.fn(() => of(true)),
    } as unknown as BackendService;
    facade = new ToolbeltFacade(store, backendService, localStorageService,messageService);
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const itemName = 'testItem';
    const width = 100;
    const height = 100;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.sendPopupRoutingAction(itemName, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  });

  it('should dispatch show window when is called', () => {
    const spy = jest.spyOn(backendService, 'onShowWindow');
    facade.showWindow();
    expect(spy).toHaveBeenCalled();
  });

  it('should call sendRequest on messageHandler with the correct message', () => {
    const message = 'testMessage';
    const sendRequestSpy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(of('response'));

    const result = facade.sendRequest(message);

    expect(sendRequestSpy).toHaveBeenCalledWith(message);
    result.subscribe((response) => {
      expect(response).toBe('response');
    });
  });

  it('should dispatch getProcessFittingStatus action when getProcessStatus is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getProcessStatus();

    expect(dispatchSpy).toHaveBeenCalledWith(getProcessFittingStatus());
  });
  it('should select only updated fitting', () => {
    const fitting = { updated: true };
    const selectSpy = jest.spyOn(store, 'select');
    selectOnlyFitting.projector(state);
    const result = facade.selectOnlyUpdatedFitting();

    expect(selectSpy).toHaveBeenCalled();
  });

  it('should select process fitting', () => {
    const fittingStatus = { value: true } as BooleanObject;
    const selectSpy = jest.spyOn(store, 'select').mockReturnValue(of(fittingStatus));

    const result = facade.selectProcessFitting();

    expect(selectSpy).toHaveBeenCalledWith(selectProcessFittStatus);
    result.subscribe((response) => {
      expect(response).toBe(fittingStatus);
    });
  });

  it('should dispatch updateOnlyFitting action when updateOnlyFitting is called with valid parameters', () => {
    const elementShape = 'testShape';
    const isChecked = true;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateOnlyFitting(elementShape, isChecked);

    expect(dispatchSpy).toHaveBeenCalledWith(updateOnlyFitting({ categoryName: elementShape, isChecked: isChecked }));
  });

  it('should not dispatch updateOnlyFitting action when systemName is empty', () => {
    const elementShape = '';
    const isChecked = true;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateOnlyFitting(elementShape, isChecked);

    expect(dispatchSpy).not.toHaveBeenCalled();
  });

  it('should not dispatch updateOnlyFitting action when isChecked is undefined', () => {
    const elementShape = 'testShape';
    const isChecked = undefined;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateOnlyFitting(elementShape, isChecked);

    expect(dispatchSpy).not.toHaveBeenCalled();
  });
});

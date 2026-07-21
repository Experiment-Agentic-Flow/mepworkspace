/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ToolbeltFacade } from './toolbelt-facade';
import { getProcessFittingStatus, sendPopupRoutingAction } from '../toolbelt.actions';
import { Observable, of } from 'rxjs';
import { BackendService, DataInitializerService, LocalStorageService } from '../../../../../utils/src';
import { selectProcessFittStatus } from '../tool-belt.selector';
import { ToolBeltState } from '../tool-belt.reducer';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { BooleanObject } from '../../models/boolean-object';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ElectricalSettingsReturnCodes } from '../../models/electrical-settings-return-codes';
import { provideMockActions } from '@ngrx/effects/testing';
import { GlobalConstants } from '../../constants/global-constants';
import { ShiftElementDirections } from '../../../../../../shared/ui/src/lib/enums/shift-segment-directions';
import { RotateElementDirection } from '../../models/rotate-element-direction';
import { RotateElementReturnCodes } from '../../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftSegmentReturnCodes } from '../../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';

describe('ToolbeltFacade', () => {
  let facade: ToolbeltFacade;
  let store: MockStore<ToolBeltState>;
  let dataService: DataInitializerService;
  let backendService: BackendService;
  let actions$: Observable<any>;
  let localStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });
  let state: ToolBeltState;
  const initialState = {
    accordionGroups: [],
    systemInfo: [],
    categoryList: [],
    fittingList: [],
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
    isProcessFittingsOnly: '',
  };

  beforeEach(() => {
    backendService = {
      messageHandler: { sendRequestAsync: jest.fn() },
    } as unknown as BackendService;

    dataService = {
      onProcessFittingsOnly: jest.fn(),
    } as unknown as DataInitializerService;

    localStorage.getStorage = jest.fn().mockReturnValue('test');

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ToolbeltFacade,
        provideMockActions(() => actions$),
        {
          provide: LocalStorageService,
          useValue: localStorage,
        },
        provideMockStore({ initialState }),
      ],
    });
    store = TestBed.inject(MockStore);
    facade = new ToolbeltFacade(store, backendService, localStorageService, dataService);

    state = {
      accordionGroups: [],
      systemInfo: [],
      categoryList: [],
      fittingList: [],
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
      isHangerUpdated: { value: false } as BooleanObject,
      isClearanceUpdated: { value: false } as BooleanObject,
      isProcessFittingsOnly: '',
      invalidShortcut: ElectricalSettingsReturnCodes.Success,
      configurationLocation: '',
      projects: [],
    };
    store.setState(state);
  });

  it('should update dispatch local storage', () => {
    // Arrange
    const key = 'key';
    const value = 'value';
    jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    // Act
    facade.updateDispatchLocalStorage(key, value);

    // Assert
    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(key, value);
  });

  it('should rotate element', () => {
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    spy.mockReturnValue(Promise.resolve(RotateElementReturnCodes.Success));
    facade.rotateElement(90, RotateElementDirection.Left);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.RotateElement, [90, RotateElementDirection.Left]);
  });

  it('should shift element', () => {
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    spy.mockReturnValue(Promise.resolve(ShiftSegmentReturnCodes.Success));
    facade.shiftElement(ShiftElementDirections.MoveRight);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ShiftSegment, [ShiftElementDirections.MoveRight]);
  });

  it('should process enable', () => {
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');
    spy.mockReturnValue(Promise.resolve(''));
    facade.processEnable(true);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ProcessEnable, [true]);
  });

  it('should show non standard', () => {
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(true));
    facade.showNonStandard(true).subscribe((result) => {
      expect(result).toBe(true);
    });
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ShowNonStandardCall, [true]);
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const itemName = 'testItem';
    const width = 100;
    const height = 100;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.sendPopupRoutingAction(itemName, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  });

  it('should call sendPopupRoutingWpfDialogs', () => {
    const itemName = 'testItem';
    const selectedName = 'test';

    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    facade.sendPopupRoutingWpfDialogs(itemName, selectedName);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.HandleWpfDialogs, [itemName, selectedName]);
  });

  it('should dispatch getProcessFittingStatus action when getProcessStatus is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getProcessStatus();

    expect(dispatchSpy).toHaveBeenCalledWith(getProcessFittingStatus());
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
    const dispatchSpy = jest.spyOn(dataService, 'onProcessFittingsOnly');

    facade.updateOnlyFitting(elementShape, isChecked);

    expect(dispatchSpy).toHaveBeenCalledWith(elementShape, isChecked);
  });

  it('should not dispatch updateOnlyFitting action when category is undefined', () => {
    const isChecked = true;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateOnlyFitting(undefined, isChecked);

    expect(dispatchSpy).not.toHaveBeenCalled();
  });

  it('should not dispatch updateOnlyFitting action when isChecked is undefined', () => {
    const elementShape = 'testShape';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.updateOnlyFitting(elementShape, undefined);

    expect(dispatchSpy).not.toHaveBeenCalled();
  });

  it('should send popup routing with no dialogs', () => {
    const itemName = 'testItem';
    const selectedSystemName = 'testSystem';
    const selectedCategory = 'testCategory';
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

    facade.sendPopupRoutingNoDialogs(itemName, selectedSystemName, selectedCategory);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.HandleCommandsWithNoDialogs, [
      itemName,
      selectedSystemName,
      selectedCategory,
    ]);
  });
});

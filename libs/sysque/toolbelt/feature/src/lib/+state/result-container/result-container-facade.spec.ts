/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ResultContainerFacade } from './result-container-facade';
import { ADD_FITTING_TAB_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';
import { of } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { selectCurateSearchResult, selectLastCurateSearchQuery } from '../curate-search/curate-search-selector';
import { Discipline, ResultInformation } from '../../models/result-information';
import { selectTreeViewResultInformation } from '../fitting-tree-view/fitting-tree-view-selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { DotNetRequestMessageService, ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { AddToSystemReceiveController } from '../../receive-controllers/add-to-system-receive-controller';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { AddToSystemReturnCodes } from '../../models/add-to-system-return-codes';


describe('ResultContainerFacade', () => {
  let store: MockStore;
  let facade: ResultContainerFacade;
  let stateManager = <SystemStateManager><unknown>{
    getAddFittingModeState: jest.fn(),
    saveChanges: jest.fn()
  };
  let localStorageService = <LocalStorageService><unknown>{
    localStorageUpdate$: of('test'),
    getStorage: jest.fn().mockReturnValue('testValue'),
    updateDispatchLocalStorage: jest.fn()
  }
  
  let addFittingTabFacade = {
    notifySelectorChange: {
      next: jest.fn().mockReturnValue('treeView'),

      subscribe: jest.fn().mockReturnValue('treeView'),
    },
  };
  let messageService: ReceiveMessageHandler;
  let messageHandler = <DotNetRequestMessageService><unknown>{
    sendRequestAsync: jest.fn()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ResultContainerFacade,
        {
          provide: ReceiveMessageHandler,
          useValue: {
            registerController: jest.fn(() => new AddToSystemReceiveController(localStorageService)),
          }
        },
        provideMockStore(),
        { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: addFittingTabFacade },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: DotNetRequestMessageService, useValue: messageHandler },
        { provide: SystemStateManager, useValue: stateManager },
      ],
    });
    
    messageService = TestBed.inject(ReceiveMessageHandler);
    stateManager = TestBed.inject(SystemStateManager);
    store = TestBed.inject(MockStore);
    facade = TestBed.inject(ResultContainerFacade);
  });

  it('should have a notifySelectorChange$ BehaviorSubject with initial value "curateSearch"', () => {
    expect(facade.notifySelectorChange$).toBeDefined();
    expect(facade.notifySelectorChange$.getValue()).toEqual('curateSearch');
  });

  it('should select selectTreeViewResultInformation when selectTreeVewResult is called', (done) => {
    const resultInformation = [
      {
      },
    ];
    store.select = jest.fn().mockReturnValue(of(resultInformation));

    facade.selectTreeVewResult().subscribe((result) => {
      expect(result).toEqual(resultInformation);
      done();
    });
  });

  it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction when getNext is called', () => {
    const lastCurateSearchQuery = new CurateSearchVm();
    const count = 5;

    const searchForCurateSearchActionSpy = jest.spyOn(store, 'dispatch').mockImplementation(() => { });
    const showAddFittingResultPanelActionSpy = jest.spyOn(store, 'dispatch').mockImplementation(() => { });

    facade.getNext(lastCurateSearchQuery, count, 'Imperial');

    expect(searchForCurateSearchActionSpy).toHaveBeenCalledWith(searchForCurateSearchAction({ query: lastCurateSearchQuery, count: count, unitType: 'Imperial' }));
    expect(showAddFittingResultPanelActionSpy).toHaveBeenCalledWith(showAddFittingResultPanelAction({ mode: true }));
  });

  it('should select selectLastCurateSearchQuery when selectLastCurateSearchQuery is called', (done) => {
    const lastCurateSearchQuery = new CurateSearchVm();
    store.select = jest.fn().mockReturnValue(of(lastCurateSearchQuery));

    facade.selectLastCurateSearchQuery().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectLastCurateSearchQuery);
      expect(result).toEqual(lastCurateSearchQuery);
      done();
    });
  });

  it('should select selectCurateSearchResult when selectCurateSearchResult is called', (done) => {
    const curateSearchResult = [{}];
    store.select = jest.fn().mockReturnValue(of(curateSearchResult));

    facade.selectCurateSearchResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCurateSearchResult);
      expect(result).toEqual(curateSearchResult);
      done();
    });
  });

  it('should select selectTreeViewResultInformation when selectTreeVewResult is called', (done) => {
    const resultInformation = [new ResultInformation()];
    store.select = jest.fn().mockReturnValue(of(resultInformation));

    facade.selectTreeVewResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectTreeViewResultInformation);
      expect(result).toEqual(resultInformation);
      done();
    });
  });

  it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction when getNext is called', () => {
    const lastCurateSearchQuery = new CurateSearchVm();
    const count = 5;

    const searchForCurateSearchActionSpy = jest.spyOn(store, 'dispatch').mockImplementation(() => { });
    const showAddFittingResultPanelActionSpy = jest.spyOn(store, 'dispatch').mockImplementation(() => { });

    facade.getNext(lastCurateSearchQuery, count, 'Imperial');

    expect(searchForCurateSearchActionSpy).toHaveBeenCalledWith(searchForCurateSearchAction({ query: lastCurateSearchQuery, count: count, unitType: 'Imperial' }));
    expect(showAddFittingResultPanelActionSpy).toHaveBeenCalledWith(showAddFittingResultPanelAction({ mode: true }));
  });

  it('should select selectLastCurateSearchQuery when selectLastCurateSearchQuery is called', (done) => {
    const lastCurateSearchQuery = new CurateSearchVm();
    store.select = jest.fn().mockReturnValue(of(lastCurateSearchQuery));

    facade.selectLastCurateSearchQuery().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectLastCurateSearchQuery);
      expect(result).toEqual(lastCurateSearchQuery);
      done();
    });
  });

  it('should select selectCurateSearchResult when selectCurateSearchResult is called', (done) => {
    const curateSearchResult = [{}];
    store.select = jest.fn().mockReturnValue(of(curateSearchResult));

    facade.selectCurateSearchResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCurateSearchResult);
      expect(result).toEqual(curateSearchResult);
      done();
    });
  });

  it('should get localStorageUpdate$ when getLocalStorageUpdate is called', (done) => {
    const localStorageUpdate = 'test'; facade.getLocalStorageUpdate().subscribe((result) => {
      expect(result).toEqual(localStorageUpdate);
      done();
    });
  });

  it('should get a localStorage item when getLocalStorageItem is called', () => {
    const key = 'testKey';
    const value = 'testValue'; const result = facade.getLocalStorageItem(key);
    expect(result).toEqual(value);
  });

  it('should get add fitting state', () => {
    const expectedState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: ''
    };
    jest.spyOn(stateManager, 'getAddFittingModeState').mockReturnValue(expectedState);

    const state = facade.getAddFittingState();

    expect(state).toBe(expectedState);
    expect(stateManager.getAddFittingModeState).toHaveBeenCalled();
  });

  it('should update local storage', () => {
    const key = 'testKey';
    const value = 'testValue';

    facade.updateLocalStorage(key, value);

    expect(localStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith(key, value);
  });
 
  it('should call messageHandler.sendRequestAsync with correct parameters', () => {
    const itemInfo: ResultInformation = {
      ManufacturerResult: '',
      NameResult: '',
      ImagePath: '',
      Image: '',
      Path: '',
      Discipline: Discipline.None,
      FittingId: 0,
      FittingIdNumber: ''
    }; 
    const selectedSystem = 'system1';
    const selectedCategory = 'category1';
    const isCustomContent = 'custom1';

    const spy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(AddToSystemReturnCodes.AlreadyExist));

    facade.addToSystem(itemInfo, selectedSystem, selectedCategory, isCustomContent);

    expect(spy).toHaveBeenCalledWith('AddToSystem', [itemInfo, selectedSystem, selectedCategory, isCustomContent]);
  });
});

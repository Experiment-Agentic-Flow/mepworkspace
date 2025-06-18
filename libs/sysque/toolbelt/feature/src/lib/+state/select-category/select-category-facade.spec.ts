/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { SelectCategoryFacade } from './select-category-facade';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../tool-belt.reducer';
import { TestBed } from '@angular/core/testing';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { selectManageMode } from '../tool-belt.selector';
import { BooleanObject } from '../../models/boolean-object';
import { ElectricalSettingsReturnCodes } from '../../models/electrical-settings-return-codes';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../../constants/global-constants';

describe('SelectCategoryFacade', () => {
  let facade: SelectCategoryFacade;
  let store: MockStore<Store>;
  const localStorage = <LocalStorageService>{};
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
    isProcessFittingsOnly: ''
  };

  beforeEach(() => {
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SelectCategoryFacade,
        {
          provide: LocalStorageService,
          useValue: localStorage,
        }, 
        provideMockStore({ initialState })
      ],
    });
    store = TestBed.inject(MockStore);

    facade = new SelectCategoryFacade(store, localStorage);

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
    store.setState(store);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should select manage mode', () => {
    //Arrange
    const selectSpy = jest.spyOn(store, 'select');
    selectManageMode.projector(state);

    //Act
    facade.selectManageMode();

    //Assert
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should call getStorage with SYSQUE_ELECTRICAL_STATE_KEY and return the result', () => {
    // Arrange
    jest.spyOn(localStorage, 'getStorage').mockReturnValue(GlobalConstants.SYSTEM_STATE);
   
    // Act
    const result = facade.getElectricalState();

    // Assert
    expect(result).toBe(GlobalConstants.SYSTEM_STATE);
    expect(localStorage.getStorage).toHaveBeenCalled();
  });

});

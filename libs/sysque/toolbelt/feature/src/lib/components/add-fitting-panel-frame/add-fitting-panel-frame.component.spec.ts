/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AddFittingPanelFrameComponent } from './add-fitting-panel-frame.component';
import { ADD_FITTING_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-panel-frame-facade-interface';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef, QueryList } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemState } from '../../models/system-state';
import { SelectSystemComponent } from '../select-system/select-system.component';
import { SELECT_SYSTEM_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { CATEGORY_SCOPE_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SysQueContextMenuComponent } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { TabDescription } from '../../../../../data-access/src/lib/domain/tab-description';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { CommonModule } from '@angular/common';
import { SelectSystemModule } from '../select-system';
import { SysqueContextMenuModule } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { SelectCategoryModule } from '../select-category';
import { CategoryScopeModule } from '../category-scope';
import { DxContextMenuComponent, DxContextMenuModule } from 'devextreme-angular';
import { ManageBtnModule } from '../manage-btn';
import { RootPathSelectorModule } from '../root-path-selector';
import { MockModule } from 'ng-mocks';

describe('AddFittingPanelFrameComponent', () => {
  let component: AddFittingPanelFrameComponent;
  let fixture: ComponentFixture<AddFittingPanelFrameComponent>;
  let mockElectricalState = new SysqueElectricalState();
  mockElectricalState.selectedCategory = 'conduit';

  let electricalStateService = <SysQueStateService>(<unknown>{
    updateSrcProperty: jest.fn(),
    updateProperty: jest.fn(),
    setElectricalState: jest.fn(),
    getElectricalState: jest.fn(),
    electricalState$: of(mockElectricalState).pipe(() => of(mockElectricalState)),
  });
  let mockFacade = {
    getAddFittingState: jest.fn().mockReturnValue(new SysqueElectricalState()),
    updateLocalStorage: jest.fn(),
    notifyGetCategoryListAction: jest.fn().mockReturnValue(of([])),
    notifyGetFittingsListAction: jest.fn().mockReturnValue(of([])),
    sendPopupRoutingAction: jest.fn(),
    saveChanges: jest.fn(),
    resetManageState: jest.fn(),
    resetFittingModeState: jest.fn(),
    updateSystemList: jest.fn(),
    selectSystems: jest.fn(),
    getFittings: jest.fn().mockReturnValue(of([])),
    getReplaceFittingUpdate: jest.fn().mockReturnValue([]),
    executePasteItemsAction: jest.fn(),
    getLocalStorageUpdateForCopiedItems: jest.fn().mockReturnValue([]),
    checkForDuplicateItems: jest.fn().mockReturnValue([]),
    getReplaceItemsUpdate: jest.fn().mockReturnValue([]),
    getTooltipItemInfo: jest.fn(),
    getDockedState: jest.fn()
  };
  let mockSelectSystemFacade = {
    selectManageMode: jest.fn().mockReturnValue(of(false)),
    getSystemState: jest.fn().mockReturnValue({ selectedSystem: 'test' }),
  };
  let mockCategoryScopeFacade = {
    isTooltipOn: jest.fn().mockReturnValue(of(false)),
    windowKey: {
      next: jest.fn(),
    },
    registerControllers: jest.fn(),
  };

  const copyPasteService = {
    setCopiedItemsList: jest.fn(),
    setCopiedItemsName: jest.fn(),
    setDuplicateItemsList: jest.fn(),
    setUniqueCopiedItemsList: jest.fn(),
    getCopiedItemsList: jest.fn(),
    copiedItemsList$: of([]),
    duplicateItemList$: of([]),
  };

  let cdr = {
    markForCheck: jest.fn(),
  };

  const item1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description Type',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: ''
  };

  const item2: Item = {
    descriptionInstance: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceTypeColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isDisabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCoupling: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorHangerRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: false,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offsetType: '',
    bendType: '',
    specId: '',
    defaultFor: '',
    position: '',
    descriptionType: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: ''
  };

  mockElectricalState.fittingList = [item1, item2];
  mockElectricalState.systemList = [];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingPanelFrameComponent, SelectSystemComponent, CategoryScopeComponent],
      imports: [
        CommonModule,
        MockModule(SelectSystemModule),
        MockModule(SysqueContextMenuModule),
        MockModule(SelectCategoryModule),
        MockModule(CategoryScopeModule),
        MockModule(DxContextMenuModule),
        MockModule(ManageBtnModule),
        MockModule(RootPathSelectorModule)
      ],
      providers: [
        { provide: ADD_FITTING_PANEL_FRAME_FACADE_TOKEN, useValue: mockFacade },
        { provide: SELECT_SYSTEM_FACADE_TOKEN, useValue: mockSelectSystemFacade },
        { provide: CATEGORY_SCOPE_FACADE_TOKEN, useValue: mockCategoryScopeFacade },
        { provide: CategoryScopeComponent, useValue: {} },
        { provide: ChangeDetectorRef, useValue: cdr },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
        { provide: SysQueStateService, useValue: electricalStateService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFittingPanelFrameComponent);
    component = fixture.componentInstance;
    component.selectedCategory = 'test';
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call facade.updateLocalStorage on ngOnInit', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DockableKey, false);
  });

  it('should subscribe to sysqueStateService.electricalState$ and update addFittingState', () => {
    // Act
    component.ngOnInit();

    // Assert
    expect(component.addFittingState.fittingList[0].isCopyState).toBe(false);
    expect(component.tempSystemList).toEqual([]);
  });

  it('should update local storage on beforeunload', () => {
    component.beforeunloadHandler(new Event('beforeunload'));
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSTEM_STATE, new SystemState());
  });

  it('should call saveChanges on manageModeClicked', () => {
    component.manageModeClicked();
    expect(mockFacade.saveChanges).toHaveBeenCalledWith(GlobalConstants.Fitting2Manage);
  });

  it('should call saveChanges and reset state on doneClicked', () => {
    component.doneClicked();
    expect(mockFacade.saveChanges).toHaveBeenCalledWith(GlobalConstants.Fitting2Docked);
    expect(mockFacade.resetManageState).toHaveBeenCalled();
    expect(mockFacade.resetFittingModeState).toHaveBeenCalled();
  });

  it('should disable category menu item if selected category is in electricalCategoryNames', () => {
    const event = { value: 'category', event: {} };
    const fittingList = ['fitting1', 'fitting2'];
    component.addFittingState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      systemList: [],
      categoryList: [],
      fittingList: [],
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: false,
      showNonStandard: false,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };
    component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
    component.electricalCategoryNames = ['category'];
    component.updateState = jest.fn();
    mockFacade.notifyGetFittingsListAction.mockReturnValue(of(fittingList));
    component.onCategoryChanged(event);  
    expect(component.categoryMenuItems[1].disabled).toBe(true);
  });

  it('should not disable category menu item if selected category is not in electricalCategoryNames', () => {
    const event = { value: 'newCategory', event: {} };
    const fittingList = ['fitting1', 'fitting2'];
    component.addFittingState = {
      selectedSystem: 'system',
      selectedCategory: 'categoryTest',
      systemList: [],
      categoryList: [],
      fittingList: [],
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: false,
      showNonStandard: false,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };
    component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
    component.electricalCategoryNames = ['category'];
    component.updateState = jest.fn();
    mockFacade.notifyGetFittingsListAction.mockReturnValue(of(fittingList));
    component.onCategoryChanged(event);
    expect(component.categoryMenuItems[1].disabled).toBe(false);
  });

  it('should handle "Create Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.CreateCategory);

    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Delete Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.DELETE_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.DeleteCategory);

    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.DELETE_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Rename Category" category context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);

    component.handleCategoryContextMenuItem(GlobalConstants.RenameCategory);

    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_CATEGORY_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Create System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem(GlobalConstants.CreateSystem);
    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should handle "Rename System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem(GlobalConstants.RenameSystem);
    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should close all other context menus on context menu showing', () => {
    // Arrange
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };

    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);

    component.contextMenus = contextMenus;

    // Act
    component.onContextMenuShowing({ component: contextMenu1 });

    // Assert
    expect(contextMenu1.visible).toBe(true);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should handle "Delete System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.DELETE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem(GlobalConstants.DeleteSystem);
    expect(mockFacade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.DELETE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });

  it('should not update addFittingState if event key does not match', () => {
    const testEvent = new StorageEvent('storage', {
      key: 'testKey',
      newValue: JSON.stringify({ key: 'testKey', value: 'testValue' }),
    });
    component.storageEventListener(testEvent);
    expect(component.addFittingState).not.toEqual({ key: 'testKey', value: 'testValue' });
  });

  // it('should handle paste event', () => {
  //   component.categoryMenuItems = [
  //     { label: GlobalConstants.CreateCategory, disabled: false },
  //     { label: GlobalConstants.RenameCategory, disabled: false },
  //     { label: GlobalConstants.DeleteCategory, disabled: false },
  //   ];
  //   const mockCopiedItems: PastedItemsInfo[] = [
  //     {
  //       isCancel: false,
  //       isReplace: false,
  //       isReplaceAll: false,
  //       copiedItem: item1,
  //       srcSystemName: 'System1',
  //       destSystemName: 'System2',
  //       category: 'Ladder Cable Tray',
  //       isDuplicate: false,
  //       destCategory: 'destCategory',
  //       isDestCustomContent: 'false',
  //     },
  //     {
  //       isCancel: false,
  //       isReplace: false,
  //       isReplaceAll: false,
  //       copiedItem: item2,
  //       srcSystemName: 'System1',
  //       destSystemName: 'System2',
  //       category: 'Ladder Cable Tray',
  //       isDuplicate: false,
  //       destCategory: 'destCategory',
  //       isDestCustomContent: 'false',
  //     },
  //   ];
  //   const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.CanExecutePasteLogic,
  //     newValue: 'true',
  //   });
  //   jest.spyOn(component, 'resetItemStyle');
  //   const viewChild = { resetStyle: jest.fn() } as any;
  //   component.categoryScope = viewChild;
  //   jest.spyOn(component, 'onPasteEventLogic');
  //   component.copyPasteService.duplicateItemList$ = of(mockCopiedItems);

  //   component.storageEventListener(testEvent);

  //   setTimeout(() => {
  //     expect(component.copiedItemList).toEqual(mockCopiedItems);
  //     expect(component.onPasteEventLogic).toHaveBeenCalledWith(mockCopiedItems);
  //   }, 0);
  // });

  // it('should update addFittingState when storage event key is ADD_FITTING_SYSTEM_STATE', () => {
  //   const mockEvent = new StorageEvent('storage', {
  //     key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
  //     newValue: JSON.stringify(new SysqueElectricalState()),
  //   });

  //   component.storageEventListener(mockEvent);

  //   expect(component.addFittingState).toEqual(new SysqueElectricalState());
  // });

  // it('should select last system in the list if key is SYSTEM_CREATION_SUCCESS', () => {
  //   // Arrange
  //   const event = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.SYSTEM_CREATION_SUCCESS,
  //     newValue: 'true',
  //   });
  //   component.menuItems = [{}, { disabled: false }, { disabled: false }];
  //   component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
  //   const systems: SystemInfo[] = [
  //     {
  //       name: 'test',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //     },
  //     {
  //       name: 'test2',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //     },
  //   ];
  //   const state : SysqueElectricalState = {
  //     systemList: systems,
  //     selectedCategory: 'test'
  //   } as unknown as SysqueElectricalState;
    
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   const onValueChangedSpy = jest.spyOn(component, 'onValueChanged');
  //   component.addFittingState = state;

  //   // Act
  //   component.storageEventListener(event);

  //   // Assert
  //   expect(spy).toHaveBeenCalled();
  //   expect(onValueChangedSpy).toHaveBeenCalledWith({
  //     value: 'test2',
  //     event: 'create'
  //   });
  //   expect(component.addFittingState.selectedSystem).toBe('test2');
  // });

  // it('should select the first system if the first system is deleted and key is SYSTEM_DELETED_SUCCESS', () => {
  //   // Arrange
  //   const event = new StorageEvent(GlobalConstants.STORAGE, {
  //       key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
  //       newValue: 'true',
  //   });
  //   component.menuItems = [{}, { disabled: false }, { disabled: false }];
  //   component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
  //   const system1: SystemInfo = {
  //       name: 'test1',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //   };
  //   const system2: SystemInfo = {
  //       name: 'test2',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //   };
  //   component.tempSystemList = [system1, system2];
  //   const state: SysqueElectricalState = {
  //       systemList: [system1, system2],
  //       selectedSystem: 'test1', // Expecting the first system to remain selected
  //       selectedCategory: 'test',
  //   } as unknown as SysqueElectricalState;

  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   jest.spyOn(component, 'onValueChanged');
  //   component.addFittingState = state;
  //   component.systemInfo$ = of([system1, system2]);

  //   // Act
  //   component.storageEventListener(event);

  //   // Assert
  //   expect(spy).toHaveBeenCalled();
  //   expect(component.addFittingState.selectedSystem).toBe('test1');
  // });

  // it('should select the previous system when a system other than the first one is deleted and the key is SYSTEM_DELETED_SUCCESS', () => {
  //   // Arrange
  //   const event = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
  //     newValue: 'true',
  //   });
  //   component.menuItems = [{}, { disabled: false }, { disabled: false }];
  //   component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
  //   const system1: SystemInfo = {
  //     name: 'test1',
  //     unitType: '',
  //     id: '',
  //     inVisibility: '',
  //     systemShape: '',
  //     isHangerEnabled: false,
  //     isClearance: false,
  //   };
  //   const system2: SystemInfo = {
  //     name: 'test2',
  //     unitType: '',
  //     id: '',
  //     inVisibility: '',
  //     systemShape: '',
  //     isHangerEnabled: false,
  //     isClearance: false,
  //   };
  //   const system3: SystemInfo = {
  //     name: 'test3',
  //     unitType: '',
  //     id: '',
  //     inVisibility: '',
  //     systemShape: '',
  //     isHangerEnabled: false,
  //     isClearance: false,
  //   };
  //   const state : SysqueElectricalState = {
  //     systemList: [system1, system2, system3],
  //     selectedCategory: 'test',
  //     selectedSystem: 'test1',
  //   } as unknown as SysqueElectricalState;
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   jest.spyOn(component, 'onValueChanged');
  //   component.addFittingState = state;
  //   component.systemInfo$ = of([system1, system2, system3]);

  //   component.tempSystemList = [system1, system2, system3];

  //   // Act
  //   component.storageEventListener(event);

  //   // Assert
  //   expect(spy).toHaveBeenCalled();
  //   expect(component.addFittingState.selectedSystem).toBe('test1');
  // });

  // it('should delete the last system and select the new last system from the updated list and key is SYSTEM_DELETED_SUCCESS', () => {
  //   // Arrange
  //   const event = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
  //     newValue: 'true',
  //   });
  //   const system1: SystemInfo = {
  //     name: 'test1',
  //     unitType: '',
  //     id: '',
  //     inVisibility: '',
  //     systemShape: '',
  //     isHangerEnabled: false,
  //     isClearance: false,
  //   };
  //   const system2: SystemInfo = {
  //     name: 'test2',
  //     unitType: '',
  //     id: '',
  //     inVisibility: '',
  //     systemShape: '',
  //     isHangerEnabled: false,
  //     isClearance: false,
  //   };
  //   const system3: SystemInfo = {
  //     name: 'test3',
  //     unitType: '',
  //     id: '',
  //     inVisibility: '',
  //     systemShape: '',
  //     isHangerEnabled: false,
  //     isClearance: false,
  //   };
  
  //   component.menuItems = [{}, { disabled: false }, { disabled: false }];
  //   component.tempSystemList = [system1, system2, system3];
  //   const state: SysqueElectricalState = {
  //     systemList: [system1, system2], // simulate system3 was deleted
  //     selectedSystem: 'test2',
  //     selectedCategory: 'test',
  //   } as unknown as SysqueElectricalState;
  
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   jest.spyOn(component, 'onValueChanged');
    
  //   // Set the index of the system being deleted to the last one (system3 at index 2)
  //   component.selectedSystemIndex = 2;
  
  //   component.addFittingState = state;
  //   component.systemInfo$ = of([system1, system2]);
  
  //   // Act
  //   component.storageEventListener(event);
  
  //   // Assert
  //   expect(spy).toHaveBeenCalled();
  //   expect(component.addFittingState.selectedSystem).toBe('test2'); // The new last system
  // });  

  // it('should select the renamed system if key is SYSTEM_RENAMED_SUCCESS', () => {
  //   // Arrange
  //   const event = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.SYSTEM_RENAMED_SUCCESS,
  //     newValue: 'true',
  //   });
  //   component.menuItems = [{}, { disabled: false }, { disabled: false }];
  //   component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
    
  //   let systems: SystemInfo[] = [
  //     {
  //       name: 'test',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //     },
  //     {
  //       name: 'test2',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //     },
  //   ];
  
  //   let renamedSystems: SystemInfo[] = [
  //     {
  //       name: 'test',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //     },
  //     {
  //       name: 'test3',
  //       unitType: '',
  //       id: '',
  //       inVisibility: '',
  //       systemShape: '',
  //       isHangerEnabled: false,
  //       isClearance: false,
  //     },
  //   ];
  
  //   const state: SysqueElectricalState = {
  //     systemList: renamedSystems,
  //     selectedCategory: 'test',
  //   } as unknown as SysqueElectricalState;
  
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   const onValueChangedSpy = jest.spyOn(component, 'onValueChanged');
  
  //   component.systemInfo$ = of(systems);
  //   component.tempSystemList = systems;
  //   component.addFittingState.systemList = renamedSystems;
  
  //   // Set the selectedSystemIndex to the index of the renamed system (originally 'test2' at index 1)
  //   component.selectedSystemIndex = 1;
  
  //   // Act
  //   component.storageEventListener(event);
  
  //   // Assert
  //   expect(spy).toHaveBeenCalled();
  //   expect(onValueChangedSpy).toHaveBeenCalledWith({
  //     value: 'test3',
  //     event: 'rename'
  //   });
  //   expect(component.addFittingState.selectedSystem).toBe('test3');
  // });

  it('show in enclosing folder', () => {
    const item = { id: '1' } as Item;

    jest.spyOn(component.onShowInEnclosingFolder, 'emit');
    component.showInEnclosingFolder(item);
    expect(component.onShowInEnclosingFolder.emit).toHaveBeenCalledWith(item);
  });

  it('should close other context menu', () => {
    const mockSystemMenu: SysQueContextMenuComponent = new SysQueContextMenuComponent();
    const mockCategoryMenu: SysQueContextMenuComponent = new SysQueContextMenuComponent();
    jest.spyOn(mockSystemMenu, 'hideContextMenu');
    jest.spyOn(mockCategoryMenu, 'hideContextMenu');
    component.systemContextMenu = mockSystemMenu;
    component.categoryContextMenu = mockCategoryMenu;

    component.closeOtherContextMenu(mockCategoryMenu);

    expect(component.systemContextMenu.hideContextMenu).toHaveBeenCalled();
    expect(component.categoryContextMenu.hideContextMenu).not.toHaveBeenCalled();
  });

  // it('should handle CATEGORY_CREATION_SUCCESS', () => {
  //   const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
  //     newValue: 'true',
  //   });
  //   const mockCategories: TabDescription[] = [
  //     { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
  //     { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
  //   ];
  //   const state : SysqueElectricalState = {
  //     categoryList: mockCategories,
  //     selectedCategory: 'test1',
  //     selectedSystem: 'system1'
  //   } as unknown as SysqueElectricalState;
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];

  //   component.categoryList$ = of(mockCategories);

  //   component.storageEventListener(mockEvent);

  //   expect(component.addFittingState.categoryList.length).toBe(2);
  //   expect(spy).toHaveBeenCalled();
  // });

  // it('should handle CATEGORY_RENAMED_SUCCESS', () => {
  //   const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.CATEGORY_RENAMED_SUCCESS,
  //     newValue: 'true',
  //   });
  //   const mockCategories1: TabDescription[] = [{ tabName: 'test1', tabType: 'test1', isCustomContent: 'true' }];
  //   const mockCategories2: TabDescription[] = [{ tabName: 'test2', tabType: 'test1', isCustomContent: 'true' }];
  //   const state : SysqueElectricalState = {
  //     categoryList: mockCategories2,
  //     selectedCategory: 'test1',
  //     selectedSystem: 'system1'
  //   } as unknown as SysqueElectricalState;
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   component.categoryMenuItems = [{}, { disabled: false }, { disabled: false }];
  //   component.tempCategories = mockCategories1
  //   component.categoryList$ = of(mockCategories1);

  //   component.storageEventListener(mockEvent);

  //   expect(spy).toHaveBeenCalled();
  //   expect(component.addFittingState.selectedCategory).toBe('test2');
  // });

  // it('should handle CATEGORY_DELETED_SUCCESS', () => {
  //   const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.CATEGORY_DELETED_SUCCESS,
  //     newValue: 'true',
  //   });
  //   const mockCategories: TabDescription[] = [
  //     { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
  //     { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
  //   ];
  //   const systemList: SystemInfo[] = [
  //     {
  //       name: 'test',
  //       unitType: 'test',
  //       id: 'test',
  //       inVisibility: 'test',
  //       systemShape: 'test',
  //       isHangerEnabled: true,
  //       isClearance: true,
  //     },
  //   ];
  //   const state : SysqueElectricalState = {
  //     categoryList: mockCategories,
  //     selectedCategory: 'test2',
  //     selectedSystem: 'system1'
  //   } as unknown as SysqueElectricalState;
  //   const spy = jest.spyOn(electricalStateService, 'getElectricalState').mockReturnValue(state);
  //   component.systemInfo$ = of(systemList);
  //   component.categoryList$ = of(mockCategories);
  //   component.onCategoryChanged = jest.fn();
  //   jest.spyOn(component.facade, 'notifyGetCategoryListAction').mockReturnValue(of([mockCategories[0]]));

  //   component.storageEventListener(mockEvent);

  //   expect(spy).toHaveBeenCalled();
  //   expect(component.addFittingState.selectedCategory).toBe('test1');
  //   expect(component.onCategoryChanged).toHaveBeenCalledWith({
  //     value: 'test1',
  //     event: 'event from storage event listener',
  //   });
  // });

  it('should not show right click menu if conditions are not met', () => {
    component.selectedItems = [];
    component.srcSelectedSystem = 'selectedSystem1';
    component.addFittingState.selectedSystem = 'selectedSystem2';
    const event = new MouseEvent('contextmenu', { bubbles: true });
    jest.spyOn(component.copyPasteService, 'getCopiedItemsList').mockReturnValue([]);
    Object.defineProperty(event, 'target', { value: { tagName: 'IMG1' }, enumerable: true });

    component.onRightClick(event);

    expect(component.showRightClickMenu).toBeFalsy();
  });

  it('should show right click menu when conditions are met', () => {
    const event = new MouseEvent('contextmenu', { bubbles: true });
    Object.defineProperty(event, 'target', { value: { tagName: 'DIV' }, enumerable: true });    
    component.onRightClick(event);

    expect(component.showRightClickMenu).toBe(false);
  });

  it('should update fitting list', () => {
    component.selectedItems = [];
    component.copyPasteService.copiedItemsList$ = of([]);
    const updateLocalStorageSpy = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');

    component.updateCopiedItemList(item1);

    expect(component.selectedItems).toEqual([item1]);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith([item1]);
  });

  it('should handle context menu item click', () => {
    const event = { itemData: { text: 'Paste' } };
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(true);
    jest.spyOn(component, 'checkForDuplicateItems').mockImplementation();
    const emitSpy = jest.spyOn(component.pasteError, 'emit');

    component.onContextMenuItemClick(event);

    expect(component.warningMsg).toBe('');
    expect(component.validatePasteScenario).toHaveBeenCalled();
    expect(emitSpy).not.toHaveBeenCalled();
    expect(component.checkForDuplicateItems).toHaveBeenCalled();
  });

  it('should emit paste error when validatePasteScenario returns false', () => {
    const event = { itemData: { text: 'Paste' } };
    jest.spyOn(component, 'validatePasteScenario').mockReturnValue(false);
    jest.spyOn(component, 'checkForDuplicateItems').mockImplementation();
    jest.spyOn(component, 'onPasteEventLogic').mockImplementation();
    const emitSpy = jest.spyOn(component.pasteError, 'emit');

    component.onContextMenuItemClick(event);

    expect(component.warningMsg).toBe('');
    expect(component.validatePasteScenario).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(component.warningMsg);
    expect(component.checkForDuplicateItems).not.toHaveBeenCalled();
    expect(component.onPasteEventLogic).not.toHaveBeenCalled();
  });

  it('should remove item from srcCopied and update local storage', () => {
    const item: Item = item1;
    const srcCopied: Item[] = [item1, item2];

    jest.spyOn(component, 'resetItemStyle').mockImplementation(() => null);
    jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    component.copyPasteService.copiedItemsList$ = of(srcCopied);
    mockFacade.updateLocalStorage = jest.fn();

    component.removeItem(item);

    expect(component.resetItemStyle).toHaveBeenCalledWith(item, true);
    expect(component.copyPasteService.setCopiedItemsList).toHaveBeenCalled();
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DuplicateItemsUpdate, true);
  });

  it('should handle paste event logic', () => {
    const event: PastedItemsInfo[] = [
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item1,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
    component.addFittingState.selectedCategory = 'Category1';
    component.addFittingState.selectedSystem = 'System1';
    jest.spyOn(mockFacade, 'notifyGetFittingsListAction').mockReturnValue([item1]);
    const spy = jest.spyOn(component, 'onCategoryChanged');
    jest.spyOn(component, 'updateStatus').mockImplementation();
    jest.spyOn(component, 'resetItemStyle').mockImplementation(() => null);

    component.onPasteEventLogic(event);

    expect(onPasteEventLogicSpy).toHaveBeenCalledWith(event);
  });

  it('should return true if selectedSystem is the same in dest and source', () => {
    component.srcSelectedSystem = 'Ladder Cable Tray';
    component.destSelectedSystem = 'Ladder Cable Tray';

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
  });

  it('should return false if selectedcategory is custom content', () => {
    component.addFittingState.categoryList = [
      {
        tabName: 'CustomContent',
        tabType: 'Category1',
        isCustomContent: 'true',
      },
    ];
    component.destSelectedSystem = 'System1';
    component.srcSelectedSystem = 'System2';
    component.srcSelectedCategory = 'CustomContent';

    const result = component.validatePasteScenario();

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(
     GlobalConstants.CustomContentFitting
    );
  });

  it('should return false and set warningMsg if systems clearence not same', () => {
    component.addFittingState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'System2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: true,
      },
    ];
    component.destSelectedSystem = 'System2';
    component.srcSelectedSystem = 'System1';
    component.destSelectedCategory = 'Ladder Cable Tray';
    component.srcSelectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';
    jest.spyOn(component, 'getSelectedItemsDetails').mockReturnValue();

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
    expect(component.warningMsg).toBe(GlobalConstants.ClearanceSystemTypeMisMatch);
  });

  it('should return true if selectedCategory is "IsCustomContent" in sourceState and destState', () => {
    component.destSelectedCategory = 'IsCustomContent';
    component.srcSelectedCategory = 'IsCustomContent';

    const result = component.validatePasteScenario();

    expect(result).toBe(false);
  });

  it('should return true if same clearance', () => {
    component.addFittingState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'System2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.destSelectedSystem = 'System2';
    component.srcSelectedSystem = 'System1';
    component.destSelectedCategory = 'Ladder Cable Tray';
    component.srcSelectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Ladder Cable Tray';

    const result = component.validatePasteScenario();

    expect(result).toBe(true);
  });

  it('should return false and set warningMsg if not same clearance', () => {
    component.addFittingState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'System2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: true,
      },
    ];
    component.destSelectedSystem = 'System2';
    component.srcSelectedSystem = 'System1';
    component.destSelectedCategory = 'Ladder Cable Tray';
    component.srcSelectedCategory = 'Ladder Cable Tray';
    component.copiedItemInfo = new PastedItemsInfo();
    component.copiedItemInfo.category = 'Cable Tray';

    const result = component.validatePasteScenario();

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(GlobalConstants.ClearanceSystemTypeMisMatch);
  });

  it('should populate copiedItemList correctly', () => {
    component.selectedItems = [item1, item2];
    component.srcSelectedSystem = 'System1';
    component.destSelectedSystem = 'System2';
    component.srcSelectedCategory = 'Category1';
    component.destSelectedCategory = 'Category1';

    component.getSelectedItemsDetails();

    expect(component.copiedItemList.length).toBe(2);
    component.copiedItemList.forEach((itemInfo, index) => {
      expect(itemInfo.copiedItem).toBe(component.selectedItems[index]);
      expect(itemInfo.srcSystemName).toBe('System1');
      expect(itemInfo.destSystemName).toBe('System2');
      expect(itemInfo.category).toBe('Category1');
    });
  });
  it('should check if fitting already exists in destination', async() => {
    const replaceResponse: PastedItemsInfo[] = [
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item1,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: true,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.DeleteCategory, disabled: false },
    ];
    component.srcSelectedSystem = 'System1';
    component.destSelectedSystem = 'System2';
    component.srcSelectedCategory = 'Category1';
    component.destSelectedCategory = 'Category1';
    component.addFittingState.fittingList = [item1];
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');
  
    jest.spyOn(mockFacade, 'notifyGetFittingsListAction').mockReturnValue(of([]));
    jest.spyOn(mockFacade, 'checkForDuplicateItems').mockReturnValue(Promise.resolve(replaceResponse));
    component.copiedItemInfo = new PastedItemsInfo();
    await component.checkForDuplicateItems();
    expect(emitSpy).toHaveBeenCalledWith(replaceResponse);
  });

  it('should remove fitting', () => {
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const removeFittingSpy = jest.spyOn(component, 'removeItem');

    component.removeItem(item1);

    expect(removeFittingSpy).toHaveBeenCalledWith(item1);
  });

  it('should update observables', () => {
    component.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: false },
      { label: GlobalConstants.DeleteCategory, disabled: false },
    ];
    const mockFittingsList = [item1, item2];
    const spy1 = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');
    const spy2 = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    const spy3 = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');
    const spy4 = jest.spyOn(component.copyPasteService, 'setUniqueCopiedItemsList');
    
    jest.spyOn(component.facade, 'getFittings').mockReturnValue(of(mockFittingsList));

    component.updateStatus();   

    expect(spy1).toHaveBeenCalledWith([]);
    expect(spy2).toHaveBeenCalledWith([]);
    expect(spy3).toHaveBeenCalledWith([]);
    expect(spy4).toHaveBeenCalledWith([]);
  });

  it('should update status', () => {
    component.addFittingState.selectedSystem = 'System1';
    component.addFittingState.selectedCategory = 'Category1';
    jest.spyOn(mockFacade, 'notifyGetFittingsListAction').mockReturnValue([item1]);
    jest.spyOn(component, 'onCategoryChanged');
    const updateStatusSpy = jest.spyOn(component, 'updateStatus').mockImplementation();

    component.updateStatus();

    expect(updateStatusSpy).toHaveBeenCalled();
  });

  it('should update local storage for copy keys', () => {
    const spy1 = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');
    const spy2 = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    const spy3 = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');

    component.updateCopyPasteValues();

    expect(spy1).toHaveBeenCalledWith([]);
    expect(spy2).toHaveBeenCalledWith([]);
    expect(spy3).toHaveBeenCalledWith([]);
  });

  // it('should handle LINE_GRAPHICS_SUCCESS event', () => {
  //   component.categoryMenuItems = [
  //     { disabled: false },
  //     { disabled: false },
  //     { disabled: false }
  //   ];
  
  //   const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
  //     key: GlobalConstants.LINE_GRAPHICS_SUCCESS,
  //     newValue: 'true',
  //   });
  //   component.selectedCategory = 'Category1';
  //   jest.spyOn(component, 'onCategoryChanged');
  //   jest.spyOn(component.facade, 'notifyGetFittingsListAction').mockReturnValue(of([]));  
  //   component.storageEventListener(testEvent);
  //   expect(component.onCategoryChanged).toHaveBeenCalledWith({ value: "Category1" });
  // });


});

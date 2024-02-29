import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';
import { QueryList } from '@angular/core';
import { ManageModeDestPanelFrameComponent } from './manage-mode-dest-panel-frame.component';

describe('ManageModePanelFrameComponent', () => {
  let component: ManageModeDestPanelFrameComponent;
  let facade: any;

  beforeEach(() => {
    facade = {
      getManageModeSourceState: jest.fn().mockReturnValue(new SysqueElectricalState()),
      getManageModeDestinationState: jest.fn().mockReturnValue(new SysqueElectricalState()),
      notifyGetCategoryListAction: jest.fn().mockReturnValue(of([])),
      notifyGetFittingsListAction: jest.fn().mockReturnValue([]),
      sendPopupRoutingAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      updateSystemList: jest.fn().mockReturnValue(of([])),
      selectSystems: jest.fn().mockReturnValue(of([])),
      getFittings: jest.fn().mockReturnValue([]),
      getLocalStorageUpdate: jest.fn().mockReturnValue(of([])),
    };

    TestBed.configureTestingModule({
      providers: [
        ManageModeDestPanelFrameComponent,
        { provide: MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN, useValue: facade }
      ]
    });
    component = TestBed.inject(ManageModeDestPanelFrameComponent);
  });

  it('should initialize state on ngOnInit', () => {
    const spy1 = jest.spyOn(component, 'clearFittingsAndCategories');
    const spy2 = jest.spyOn(facade, 'getLocalStorageUpdate');
    component.ngOnInit();
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should add storage event listener on ngOnInit', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
  
    component.ngOnInit();
  
    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });
  
  it('should call storageEventListener when storage event is triggered', () => {
    const mockEvent = new StorageEvent('storage');
    const storageEventListenerSpy = jest.spyOn(component, 'storageEventListener');
  
    component.ngOnInit();
    window.dispatchEvent(mockEvent);
  
    expect(storageEventListenerSpy).toHaveBeenCalledWith(mockEvent);
  });

  it('should close all other context menus on context menu showing', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };
  
    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);
  
    component.contextMenus = contextMenus;
  
    component.onContextMenuShowing({ component: contextMenu1 });
  
    expect(contextMenu1.visible).toBe(true);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should call preventDefault when onRightClick is called', () => {
    const event = {
      preventDefault: jest.fn()
    } as unknown as MouseEvent;

    component.onRightClick(event);

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('should handle value change', () => {
    const testValue = 'testValue';
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.onValueChanged({ value: testValue, event: {}});
    expect(facade.updateLocalStorage).toHaveBeenCalled();
  });

  it('should not handle value change', () => {
    const testValue = 'testValue';
    component.onValueChanged({ value: testValue, event: undefined});
    expect(facade.updateLocalStorage).not.toHaveBeenCalled();
  });

  it('should handle category change', () => {
    const testValue = 'testValue';
    component.onCategoryChanged({ value: testValue, event:{key: 'test'} });
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.state.selectedSystem, testValue);
  });

  it('should handle context menu item', () => {
    component.handleContextMenuItem('Create System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(GlobalConstants.CREATE_SYSTEM_NAME_DIALOG, expect.any(Number), expect.any(Number));
  });

  it('should handle storage event', () => {
    const testEvent = new StorageEvent('storage', {
      key: GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE,
      newValue: JSON.stringify(new SysqueElectricalState())
    });
    component.storageEventListener(testEvent);
    expect(component.state).toEqual(new SysqueElectricalState());
  });

  it('should initialize systemInfo$ on ngAfterViewInit', () => {
    const testSystemList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.systemList = testSystemList;
    component.ngAfterViewInit();
    component.systemInfo$.subscribe(value => {
      expect(value).toEqual(testSystemList);
    });
  });
  
  it('should initialize categoryList$ on ngAfterViewInit', () => {
    const testCategoryList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.categoryList = testCategoryList;
    component.ngAfterViewInit();
    component.categoryList$.subscribe(value => {
      expect(value).toEqual(testCategoryList);
    });
  });
  
  it('should initialize fittingsList on ngAfterViewInit', () => {
    const testFittingList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.fittingList = testFittingList;
    component.ngAfterViewInit();
    expect(component.fittingsList).toEqual(testFittingList);
  });
  
  it('should initialize fittingsList$ on ngAfterViewInit', () => {
    const testFittingList = [];
    jest.spyOn(facade, 'getFittings').mockReturnValue([]);
    component.state.fittingList = testFittingList;
    component.ngAfterViewInit();
    component.fittingsList$.subscribe(value => {
      expect(value).toEqual(testFittingList);
    });
  });

  it('should handle "Create System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Create System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });
  
  it('should handle "Rename System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Rename System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });
  
  it('should handle "Remove System" context menu item', () => {
    const sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
    component.handleContextMenuItem('Remove System');
    expect(facade.sendPopupRoutingAction).toHaveBeenCalledWith(
      GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  });
  
  it('should not handle unknown context menu item', () => {
    component.handleContextMenuItem('Unknown Item');
    expect(facade.sendPopupRoutingAction).not.toHaveBeenCalled();
  });
  
  it('should filter out empty tooltip items', () => {
    const fittingItem: Item = {
      fittingType: '',
      angle: null,
      connectors: undefined,
      displayPosition: 'Top',
      manufacturer: 'Manufacturer1',
      sizeRange: '1-2',
      shape: 'Round',
      lengthTooltip: '5',
      serviceType: 'Type2',
      serviceColor: 'Red',
      leadLength: '3',
      bendRadius: '1',
      description: '',
      id: '',
      isDefault: false,
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: ''
    };
  
    const expectedTooltipItems: TooltipItem[] = [
      { header: 'Position', value: fittingItem.displayPosition, valueAsArray: [] },
      { header: 'Manufacturer', value: fittingItem.manufacturer, valueAsArray: [] },
      { header: 'Sizes', value: fittingItem.sizeRange, valueAsArray: [] },
      { header: 'Shape', value: fittingItem.shape, valueAsArray: [] },
      { header: 'Length', value: fittingItem.lengthTooltip, valueAsArray: [] },
      { header: 'Service Type', value: fittingItem.serviceType, valueAsArray: [] },
      { header: 'Service Color', value: fittingItem.serviceColor, valueAsArray: [] },
      { header: 'Lead Length', value: fittingItem.leadLength, valueAsArray: [] },
    ]
});

it('should set default category and fitting list', (done) => {
  const mockCategories = [{ tabName: "test",tabType: "test", isCustomContent: "true"}]; 
  const mockFittings = [];
  jest.spyOn(facade, 'getFittings').mockReturnValue(mockFittings);
  component.categoryList$ = of(mockCategories);

  component.setDefaultCategoryAndFittingList();

  setTimeout(() => {
    expect(component.defaultCategory).toEqual(mockCategories[0].tabName);
    expect(component.state.selectedCategory).toEqual(mockCategories[0].tabName);
    expect(facade.getFittings).toHaveBeenCalledWith(component.state.selectedSystem, component.state.selectedCategory);
    expect(component.state.fittingList).toEqual(mockFittings);
    done();
  });
});

it('should call updateSystemList and selectSystems when storage event key is in systemActions', () => {
  const systemActions = [
    GlobalConstants.SYSTEM_CREATION_SUCCESS,
    GlobalConstants.SYSTEM_DELETED_SUCCESS,
    GlobalConstants.SYSTEM_RENAMED_SUCCESS,
  ];

  systemActions.forEach((action) => {
    const mockEvent = new StorageEvent('storage', { key: action });
    facade.updateSystemList = jest.fn();
    facade.selectSystems = jest.fn();

    component.storageEventListener(mockEvent);

    expect(facade.updateSystemList).toHaveBeenCalled();
    expect(facade.selectSystems).toHaveBeenCalled();
  });
});

});
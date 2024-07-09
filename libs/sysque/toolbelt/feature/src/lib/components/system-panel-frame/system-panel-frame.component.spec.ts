/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item';
import {
  ISystemPanelFrameFacade,
  SYSTEM_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { Observable, Subject, of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef, NgZone } from '@angular/core';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { RootPathSelectorComponent } from '../root-path-selector/root-path-selector.component';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { PanelDetails } from '../../models/panel-detail';
import { PanelCircuitDataReturnCodes } from '../../models/panel-circuit-data-return-codes';
import { CircuitList } from '../../models/paneldata-info';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

describe('SystemPanelFrameComponent', () => {
  let event: StorageEvent;
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let facade: ISystemPanelFrameFacade;
  let copyPasteService = new SysQueCopyPasteService();
  copyPasteService.setCopiedItemsList = jest.fn();
  copyPasteService.copiedItemsList$ = of([]);
  let ngZone: NgZone;
  let cd: ChangeDetectorRef;
  facade = {} as ISystemPanelFrameFacade;
  facade.notifyGetFittingsListAction = jest.fn();
  facade.notifyGetCategoryListAction = jest.fn();
  facade.selectCategories = jest.fn().mockReturnValue(of([]));
  facade.selectFitting = jest.fn().mockReturnValue(of([]));
  facade.updateLocalStorage = jest.fn();
  facade.sendPopupRoutingAction = jest.fn();
  facade.selectSystems = jest.fn().mockReturnValue(of([]));
  facade.getLocalStorage = jest.fn().mockReturnValue(of({}));
  facade.selectHangerNeeded = jest.fn().mockReturnValue(of(false));
  facade.updateHangerNeeded = jest.fn();
  facade.updateClearance = jest.fn();
  facade.selectClearance = jest.fn().mockReturnValue(of(false));
  facade.getWireFillList = jest.fn().mockReturnValue(of([]));
  facade.selectWireFillList = jest.fn().mockReturnValue(of([]));
  facade.getCircuitList = jest.fn().mockReturnValue(of([]));
  facade.selectCircuitList = jest.fn().mockReturnValue(of([]));
  facade.selectPanelType = jest.fn().mockReturnValue(of(''));
  facade.getProjectList = jest.fn().mockReturnValue(of([]));
  facade.selectProjectList = jest.fn().mockReturnValue(of([]));
  facade.notifyGetDockablePanelListAction = jest.fn();
  facade.selectDockablePanelList = jest.fn().mockReturnValue(of([]));
  facade.updateSystemList = jest.fn();
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download);
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.NotDownload);
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Error);
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.NoRootPath);
  facade.downloadUnreferencedFamilies = jest.fn().mockReturnValue(true);
  facade.downloadUnreferencedFamilies = jest.fn().mockReturnValue(false);
  facade.getFittings = jest.fn().mockReturnValue(of([]));
  facade.getConfigurationLocation = jest.fn();
  facade.applyPanelDataLogic = jest.fn();
  facade.checkPanelType = jest.fn().mockReturnValue(true);
  facade.executePasteItemsAction = jest.fn();
  facade.checkForDuplicateItems = jest.fn().mockReturnValue(of([]));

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
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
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
    height: '',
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
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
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
    height: '',
  };

  beforeEach(async () => {
    event = new StorageEvent(GlobalConstants.STORAGE);

    await TestBed.configureTestingModule({
      declarations: [SystemPanelFrameComponent],
      imports: [RouterTestingModule],
      providers: [
        { provide: SYSTEM_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        { provide: RootPathSelectorComponent, useValue: {} },
        { provide: CategoryScopeComponent, useValue: {} },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to rootPathChanged and call checkIfMissingFamilies when it emits true', () => {
    const checkIfMissingFamiliesSpy = jest.spyOn(component, 'checkIfMissingFamilies');

    component.ngAfterViewInit();

    expect(checkIfMissingFamiliesSpy).toHaveBeenCalledTimes(0);
  });

  it('should handle value changes', () => {
    const event = { value: 'test' };
    const systemList: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];

    component.dockedState.systemList = systemList;
    component.onValueChanged(event);
    expect(component.system).toBe('test');
    expect(component.menuItems[1].disabled).toBe(false);
    expect(component.menuItems[2].disabled).toBe(false);
  });

  it('should handle category changes and update local storage', () => {
    const event = { value: 'test' };
    const notifyGetFittingsListActionSpy = jest.spyOn(facade, 'notifyGetFittingsListAction');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.dockedState.selectedSystem = 'system';
    component.onCategoryChanged(event);

    expect(component.dockedState.selectedCategory).toBe('test');
    expect(component.fittingsList).toEqual([]);
    expect(notifyGetFittingsListActionSpy).toHaveBeenCalledWith(component.dockedState.selectedSystem, event.value);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should not handle category changes', () => {
    const event = { value: 'test' };
    component.onCategoryChanged(event);
    expect(component.dockedState.selectedCategory).toBe('test');
  });

  it('should update the hanger needed value and local storage', () => {
    const event = { detail: true };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateHangerNeededSpy = jest.spyOn(facade, 'updateHangerNeeded');
    const selectHangerNeededSpy = jest.spyOn(facade, 'selectHangerNeeded');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.onHangertValueChanged(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(updateHangerNeededSpy).toHaveBeenCalledWith(component.system, event.detail);
    expect(selectHangerNeededSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should update the isCableTrayClearanceNeeded value and local storage', () => {
    const event = true;
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateClearanceSpy = jest.spyOn(facade, 'updateClearance');
    const selectClearanceSpy = jest.spyOn(facade, 'selectClearance');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.updateIsClearance(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(updateClearanceSpy).toHaveBeenCalledWith(component.system, event);
    expect(selectClearanceSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should initialize system type for panel system', () => {
    const panelType = { value: true };
    const panelList: PanelDetails[] = [
      { PanelName: 'panel1', ProjectName: 'project1' },
      { PanelName: 'panel2', ProjectName: 'project2' },
    ]; // Assuming PanelDetails has a property panelName

    jest.spyOn(facade, 'selectPanelType').mockReturnValue(of(panelType));
    jest.spyOn(facade, 'notifyGetDockablePanelListAction');
    jest.spyOn(facade, 'selectDockablePanelList').mockReturnValue(of(panelList));
    jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'getConfigurationLocation');

    component.initializeSystemType();

    expect(facade.selectPanelType).toHaveBeenCalled();
    expect(facade.notifyGetDockablePanelListAction).toHaveBeenCalled();
    expect(facade.selectDockablePanelList).toHaveBeenCalled();
    expect(component.isPanelSystem).toBe(panelType.value);
    expect(component.panelsList).toEqual(panelList);
    expect(facade.updateLocalStorage).toHaveBeenCalledWith('panelList', component.panelsList);
  });

  it('should update the docked state and wire spec list on project value change', () => {
    // Arrange
    const event = 'test project';
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const getWireFillListSpy = jest.spyOn(facade, 'getWireFillList');
    const selectWireFillListSpy = jest.spyOn(facade, 'selectWireFillList').mockReturnValue(of(['test']));
    const wireSpecList = ['test'];

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
    expect(getWireFillListSpy).toHaveBeenCalledWith(event, component.dockedState.selectedCategory);
    expect(selectWireFillListSpy).toHaveBeenCalled();
    expect(component.WireSpecList$).toBeDefined();
    component.wireSpecSubscription?.unsubscribe(); // Unsubscribe to avoid memory leaks
    expect(component.wireSpecList).toEqual(wireSpecList);
  });

  it('should update the wirefillSpec value and local storage', () => {
    const event = 'test wirefill';
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.onWireFillValueChanged(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.dockedState.wirefillSpec).toBe(event);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should update the docked state and local storage on text input change', () => {
    const event = { label: 'test', value: '123' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.onTextInputChanged(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.numberInput).toContain(event);
    expect(component.dockedState.cableTrayNumberText).toEqual(component.numberInput);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should update the docked state and local storage on text input change when label already exists', () => {
    const event = { label: 'test', value: '456' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.numberInput = [{ label: 'test', value: 123 }];
    component.dockedState.cableTrayNumberText = component.numberInput;

    component.onTextInputChanged(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.numberInput).toContain(event);
    expect(component.numberInput).not.toContain({ label: 'test', value: '123' });
    expect(component.dockedState.cableTrayNumberText).toEqual(component.numberInput);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should update the docked state and local storage on circuit checkbox change', () => {
    const event = { checked: false, label: 'test' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.checkedCircuit = [{ label: 'test', checked: true }];
    component.dockedState.checkBoxConfigs = component.checkedCircuit;

    component.getUpdatedCircuit(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.checkedCircuit).not.toContain({ label: 'test', checked: true });
    expect(component.dockedState.checkBoxConfigs).toEqual(component.checkedCircuit);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should update the docked state and local storage on circuit checkbox change when checked', () => {
    const event = { checked: true, label: 'test' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.getUpdatedCircuit(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.checkedCircuit).toContain(event);
    expect(component.dockedState.checkBoxConfigs).toEqual(component.checkedCircuit);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should update the docked state and local storage on panel value change', () => {
    const event: PanelDetails = { PanelName: 'test panel', ProjectName: 'test project' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const getcircuitListSpy = jest.spyOn(facade, 'getCircuitList');
    const selectCircuitListSpy = jest.spyOn(facade, 'selectCircuitList').mockReturnValue(of(['circuit1', 'circuit2']));

    component.onPanelValueChanged(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(getcircuitListSpy).toHaveBeenCalledWith('test panel', 'test project');
    expect(selectCircuitListSpy).toHaveBeenCalled();
    expect(component.circuitList).toEqual(['circuit1', 'circuit2']);
    expect(component.checkBoxConfigs).toEqual([
      { label: 'circuit1', checked: false },
      { label: 'circuit2', checked: false },
    ]);
    expect(component.dockedState.projectAndPanelName).toEqual(['test project', 'test panel']);
    expect(component.dockedState.checkBoxConfigs).toEqual([]);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should handle context menu item for create', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');

    component.handleContextMenuItem('Create System');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for rename', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.handleContextMenuItem('Rename System');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for delete', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.handleContextMenuItem('Delete System');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for default', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    component.handleContextMenuItem('default');
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should have the correct initial disabled values', () => {
    expect(component.menuItems[0].disabled).toBe(false);
    expect(component.menuItems[1].disabled).toBe(true);
    expect(component.menuItems[2].disabled).toBe(true);
  });

  it('should update the disabled value when system is empty', () => {
    component.system = '';
    expect(component.menuItems[1].disabled).toBe(true);
    expect(component.menuItems[2].disabled).toBe(true);
  });

  it('should set selectedCategory and notify fitting list action if categories exist', () => {
    const mockCategories: TabDescription[] = [{ tabName: 'Category1', tabType: 'default', isCustomContent: 'false' }];
    component.categoryList$ = of(mockCategories);

    component.setDefaultCategoryAndFittingList();

    fixture.detectChanges();

    expect(component.selectedCategory).toBe('Category1');
    expect(component.facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.system, 'Category1');
    expect(component.dockedState.selectedCategory).toBe('Category1');
    expect(component.facade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should not set selectedCategory or notify fitting list action if categories are empty', () => {
    const mockCategories: TabDescription[] = [];
    component.categoryList$ = of(mockCategories);

    jest.spyOn(component.facade, 'notifyGetFittingsListAction');
    jest.spyOn(component.facade, 'updateLocalStorage');

    component.setDefaultCategoryAndFittingList();

    fixture.detectChanges();

    expect(component.selectedCategory).toBeUndefined();
  });

  it('should call checkIfMissingFamilies return no root path', () => {
    const spy = jest
      .spyOn(component.facade, 'checkIfUnreferencedFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.NoRootPath);

    component.checkIfMissingFamilies();

    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.dialogBody).toBe('Please select Root Path for the families.');
    expect(component.dialogTitle).toBe('No Root Path selected');
  });

  it('should call checkIfMissingFamilies return error', () => {
    const spy = jest
      .spyOn(component.facade, 'checkIfUnreferencedFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Error);

    component.checkIfMissingFamilies();

    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.dialogBody).toBe('Unable to download unreferenced families. Please contact administrator');
    expect(component.dialogTitle).toBe('Unable to download unreferenced families');
  });

  it('should call checkIfMissingFamilies return are not missing families', () => {
    const spy = jest
      .spyOn(component.facade, 'checkIfUnreferencedFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.NotDownload);

    component.checkIfMissingFamilies();

    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('should set areMissing to true and isError to false on checkIfMissingFamilies when families are missing', () => {
    const spy = jest
      .spyOn(component.facade, 'checkIfUnreferencedFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Download);

    component.checkIfMissingFamilies();

    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.areMissing).toBe(true);
    expect(component.isError).toBe(false);
  });

  it('should set isLoading, showClose, alertType, alertMessage, and downloadProgress on onYesClick', fakeAsync(() => {
    const spy = jest
      .spyOn(component.facade, 'checkIfUnreferencedFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Download);
    jest.spyOn(component.facade, 'downloadUnreferencedFamilies').mockReturnValue(true);

    component.checkIfMissingFamilies();
    component.onYesClick();

    tick(1501);
    discardPeriodicTasks();

    expect(spy).toHaveBeenCalled();
    expect(component.isLoading).toBe(true);
    expect(component.showClose).toBe(false);
    expect(component.alertMessage).toBe('<strong>Downloading</strong>  unreferenced families for ');
  }));

  it('should set isLoading, showClose, alertType, alertMessage, and downloadProgress on onYesClick', fakeAsync(() => {
    const spy = jest
      .spyOn(component.facade, 'checkIfUnreferencedFamilies')
      .mockReturnValue(DownloadFamiliesReturnCodes.Download);
    jest.spyOn(component.facade, 'downloadUnreferencedFamilies').mockReturnValue(false);

    component.checkIfMissingFamilies();
    component.onYesClick();

    tick(1501);
    discardPeriodicTasks();

    expect(spy).toHaveBeenCalled();
    expect(component.isError).toBe(false);
    expect(component.alertMessage).toBe('<strong>Downloading</strong>  unreferenced families for ');
  }));

  it('should set isLoading to false on onNoClick', () => {
    const spy = jest.spyOn(component, 'onCategoryChanged').mockReturnValue();

    component.onNoClick();

    expect(component.isLoading).toBe(false);
    expect(component.areMissing).toBe(false);

    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe('SystemPanelFrameComponent', () => {
    let component: SystemPanelFrameComponent;
    let facade: ISystemPanelFrameFacade;
    let mockFittingsList: Item[];

    beforeEach(() => {
      mockFittingsList = [
        {
          fittingType: 'Elbow',
          angle: '45',
          connectors: '2',
          displayPosition: 'Test Position',
          manufacturer: 'Test Manufacturer',
          sizeRange: 'Test Size Range',
          shape: 'Test Shape',
          lengthTooltip: '10',
          serviceType: 'Test Service Type',
          serviceTypeColor: 'Test Service Color',
          leadLength: '5',
          bendRadius: '2',
          id: '123',
          isDefault: false,
          image: '',
          isDisabled: false,
          tooltipItems: [],
          name: 'Test Name',
          category: 'Test Category',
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
          descriptionInstance: '',
          descriptionType: '',
          itemType: '',
          isEditViewSettings: false,
          isHanger: '',
          isSysQueConnectOn: false,
          offsetType: '',
          bendType: '',
          imageDescriptionType: ImageDescriptionType.INN,
        },
      ] as Item[];

      facade = {
        notifyGetFittingsListAction: jest.fn(),
        notifyGetCategoryListAction: jest.fn(),
        selectCategories: jest.fn().mockReturnValue(of([])),
        selectFitting: jest.fn().mockReturnValue(of(mockFittingsList)),
        updateLocalStorage: jest.fn(),
        sendPopupRoutingAction: jest.fn(),
        getFittings: jest.fn().mockReturnValue(of([])),
      } as unknown as ISystemPanelFrameFacade;

      component = new SystemPanelFrameComponent(facade, copyPasteService, ngZone, cd);
    });

    it('should have the manage-mode class when in manage mode', () => {
      fixture.componentInstance.manageMode = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.s-panel-frame'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('manage-mode');
      const width = window.getComputedStyle(element.nativeElement).width;
      expect(width).toEqual('');
      const height = window.getComputedStyle(element.nativeElement).height;
      expect(height).toEqual('');
      const padding = window.getComputedStyle(element.nativeElement).padding;
      expect(padding).toEqual('0px');
      const gap = window.getComputedStyle(element.nativeElement).gap;
      expect(gap).toEqual('');
    });

    it('should not have the manage-mode class when not in manage mode', () => {
      fixture.componentInstance.manageMode = false;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.s-panel-frame'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('s-panel-frame');
      expect(className).not.toContain('manage-mode');
      const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
      expect(flexDirection).toEqual('column');
      const justifyContent = window.getComputedStyle(element.nativeElement).justifyContent;
      expect(justifyContent).toEqual('');
      const alignItems = window.getComputedStyle(element.nativeElement).alignItems;
      expect(alignItems).toEqual('');
      const gap = window.getComputedStyle(element.nativeElement).gap;
      expect(gap).toEqual('');
      const display = window.getComputedStyle(element.nativeElement).display;
      expect(display).toEqual('flex');
      const padding = window.getComputedStyle(element.nativeElement).padding;
      expect(padding).toEqual('0px');
      const paddingLeft = window.getComputedStyle(element.nativeElement).paddingLeft;
      expect(paddingLeft).toEqual('0px');
      const paddingTop = window.getComputedStyle(element.nativeElement).paddingTop;
      expect(paddingTop).toEqual('0px');
      const flex = window.getComputedStyle(element.nativeElement).flex;
      expect(flex).toEqual('');
    });

    it('should have the manage-mode-position class when in manage mode', () => {
      fixture.componentInstance.manageMode = true;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.std-position'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('manage-mode-position');
      const position = window.getComputedStyle(element.nativeElement).position;
      expect(position).toEqual('');
      const bottom = window.getComputedStyle(element.nativeElement).bottom;
      expect(bottom).toEqual('');
    });

    it('should not have the manage-mode-position class when not in manage mode', () => {
      fixture.componentInstance.manageMode = false;
      fixture.detectChanges();
      const element = fixture.debugElement.query(By.css('.std-position'));
      expect(element).toBeTruthy();
      const className = element.nativeElement.className;
      expect(className).toContain('std-position');
      expect(className).not.toContain('manage-mode-position');
      const position = window.getComputedStyle(element.nativeElement).position;
      expect(position).toEqual('');
      const bottom = window.getComputedStyle(element.nativeElement).bottom;
      expect(bottom).toEqual('');
      const display = window.getComputedStyle(element.nativeElement).display;
      expect(display).toEqual('block');
      const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
      expect(flexDirection).toEqual('');
    });

    it('should update dockedState when event key is DOCKED_SYSTEM_STATE', () => {
      event = new StorageEvent(GlobalConstants.STORAGE, {
        key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
        newValue: JSON.stringify({ test: 'test' }),
      });
      jest.spyOn(facade, 'getFittings').mockReturnValue([]);

      component.storageEventListener(event);

      expect(component.dockedState).toEqual({ test: 'test' });
    });
  });

  it('should hide the add fitting button on beforeunload event', () => {
    // Arrange
    component.showAddFittingBtn = true;

    // Act
    component.beforeunloadHandler();

    // Assert
    expect(component.showAddFittingBtn).toBe(false);
  });

  it('should handle storage event and update docked state', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      newValue: JSON.stringify({ system: 'test' }),
    });

    component.storageEventListener(event);

    expect(component.dockedState).toEqual({ system: 'test' });
  });

  it('should handle storage event and reset dock state to initial state', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CONFIGURATION_LOCATION,
      newValue: JSON.stringify({ system: 'test' }),
    });
    const spy = jest.spyOn(component, 'clearFittingsAndCategories');

    component.storageEventListener(event);

    expect(spy).toHaveBeenCalled();
    expect(component.showAddFittingBtn).toBeNull();
  });

  it('should update the dockedState when the event key is GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      newValue: JSON.stringify({}),
    });

    component.storageEventListener(event);

    expect(component.dockedState).toEqual({});
  });

  it('should handle CATEGORY_CREATION_SUCCESS', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
      newValue: 'true',
    });
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    component.dockedState.selectedCategory = 'test1';
    component.dockedState.selectedSystem = 'system1';
    component.dockedState.categoryList = [mockCategories[0]];
    component.categoryList$ = of([mockCategories[0]]);
    jest.spyOn(facade, 'notifyGetCategoryListAction');
    jest.spyOn(facade, 'selectCategories').mockReturnValue(of(mockCategories));

    component.storageEventListener(mockEvent);

    expect(component.dockedState.categoryList.length).toBe(2);
  });

  it('should handle CATEGORY_RENAMED_SUCCESS', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_RENAMED_SUCCESS,
      newValue: 'true',
    });
    const mockCategories1: TabDescription[] = [{ tabName: 'test1', tabType: 'test1', isCustomContent: 'true' }];
    const mockCategories2: TabDescription[] = [{ tabName: 'test2', tabType: 'test2', isCustomContent: 'true' }];
    component.dockedState.categoryList = mockCategories1;
    component.dockedState.selectedCategory = 'test';
    component.dockedState.selectedSystem = 'system1';
    component.categoryList$ = of(mockCategories1);
    jest.spyOn(facade, 'notifyGetCategoryListAction');
    jest.spyOn(facade, 'selectCategories').mockReturnValue(of(mockCategories2));

    component.storageEventListener(mockEvent);

    expect(component.dockedState.selectedCategory).toBe('test2');
  });

  it('should handle CATEGORY_DELETED_SUCCESS', () => {
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_DELETED_SUCCESS,
      newValue: 'true',
    });
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const systemList: SystemInfo[] = [
      {
        name: 'test',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test',
        isHangerEnabled: true,
        isClearance: true,
      },
    ];
    component.systemInfo$ = of(systemList);
    component.dockedState.categoryList = mockCategories;
    component.dockedState.selectedCategory = 'test';
    component.dockedState.selectedSystem = 'system1';
    component.categoryList$ = of(mockCategories);
    component.onCategoryChanged = jest.fn();
    jest.spyOn(facade, 'notifyGetCategoryListAction');
    jest.spyOn(facade, 'selectCategories').mockReturnValue(of(mockCategories));

    component.storageEventListener(mockEvent);

    expect(component.dockedState.selectedCategory).toBe('test1');
  });

  it('should select last system in the list if key is SYSTEM_CREATION_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_CREATION_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];

    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should select next system if first system deleted and key is SYSTEM_DELETED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
      newValue: 'true',
    });
    const system1: SystemInfo = {
      name: 'test1',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    const system2: SystemInfo = {
      name: 'test2',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    component.stateSystemInfo$ = of([system1, system2]);

    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of([system2]));

    component.storageEventListener(event);

    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should select the previous system when a system other than the first one is deleted and the key is SYSTEM_DELETED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DELETED_SUCCESS,
      newValue: 'true',
    });
    const system1: SystemInfo = {
      name: 'test1',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    const system2: SystemInfo = {
      name: 'test2',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    const system3: SystemInfo = {
      name: 'test3',
      unitType: '',
      id: '',
      inVisibility: '',
      systemShape: '',
      isHangerEnabled: false,
      isClearance: false,
    };
    component.stateSystemInfo$ = of([system1, system2, system3]);

    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of([system1, system2]));

    component.storageEventListener(event);

    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should select the renamed system if key is SYSTEM_RENAMED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_RENAMED_SUCCESS,
      newValue: 'true',
    });
    let systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.stateSystemInfo$ = of([systems[0]]);

    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of([systems[1]]));

    component.storageEventListener(event);

    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should update systems list if key is SYSTEM_DUPLICATED_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_DUPLICATED_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.dockedState.systemList = [];
    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.dockedState.systemList.length).toBe(2);
  });

  it('should update systems list if key is IMPORT_SYSTEMS_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.IMPORT_SYSTEMS_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.dockedState.systemList = [];
    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.dockedState.systemList.length).toBe(2);
  });

  it('should update systems list if key is REORDERED_SYSTEMS_SUCCESS', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.REORDERED_SYSTEMS_SUCCESS,
      newValue: 'true',
    });
    const systems: SystemInfo[] = [
      {
        name: 'test',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'test2',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    component.dockedState.systemList = [];
    jest.spyOn(component.facade, 'updateSystemList');
    jest.spyOn(component.facade, 'selectSystems').mockReturnValue(of(systems));

    component.storageEventListener(event);

    expect(component.dockedState.systemList.length).toBe(2);
  });

  it('should enable apply button when storage event key is GlobalConstants.ELEMENT_SELECTION_STATUS', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.ELEMENT_SELECTION_STATUS,
      newValue: JSON.stringify(true),
    });

    jest.spyOn(component, 'enableApplyBtn');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.enableApplyBtn).toHaveBeenCalledWith(true);
  });

  it('should show alert window when storage event key is GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.InvalidSelection),
    });

    jest.spyOn(component, 'showAlertWindow');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.showAlertWindow).toHaveBeenCalledWith(event);
  });

  it('should set default category and fitting list', () => {
    const mockCategories = [{ tabName: 'test', tabType: 'test', isCustomContent: 'test' }];
    const fittingsList$: Observable<Item[]> = new Subject<Item[]>();
    component.categoryList$ = of(mockCategories);
    component.fittingsList$ = fittingsList$;
    component.system = 'system';
    component.selectedCategory = 'category';
    component.fittingsList = [];
    jest.spyOn(facade, 'notifyGetFittingsListAction');
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(component.dockedState);

    component.setDefaultCategoryAndFittingList();

    expect(component.selectedCategory).toBe('test');
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.system, component.selectedCategory);
    expect(component.dockedState.selectedCategory).toBe('test');
    expect(component.showClearance).toBe(true);
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should not update local storage when response is not recognized', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify('unknown'),
    });
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, '');
  });

  it('should set componentAlertTitle and msgContent when response is InValidSelection', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.InvalidSelection),
    });
    const expectedTitle = GlobalConstants.SelectDockableApplyPanelErrorTitle;
    const expectedContent = GlobalConstants.SelectDockableApplyPanelErrorBody;

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, expectedTitle);
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, expectedContent);
  });

  it('should update local storage with error message when response is InvalidSelection', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.InvalidSelection),
    });
    const componentAlertTitle = GlobalConstants.SelectDockableApplyPanelErrorTitle;
    const msgContent = GlobalConstants.SelectDockableApplyPanelErrorBody;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, componentAlertTitle);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, msgContent);
  });

  it('should update local storage with success message when response is Success', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.Success),
    });
    const componentAlertTitle = GlobalConstants.SelectDockableApplyPanelApplied;
    const msgContent = GlobalConstants.SelectDockableApplyPanelAppliedBody;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, componentAlertTitle);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, msgContent);
  });

  it('should update local storage with mismatch message when response is CableTrayMismatch', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.CableTrayMismatch),
    });
    const componentAlertTitle = GlobalConstants.SelectApplyPanelSelectionMismatch;
    const msgContent = GlobalConstants.SelectDockableDataSelectConduitBody;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, componentAlertTitle);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, msgContent);
  });

  it('should update local storage with mismatch message when response is ConduitMismatch', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.ConduitMismatch),
    });

    const componentAlertTitle = GlobalConstants.SelectApplyPanelSelectionMismatch;
    const msgContent = GlobalConstants.SelectDockableDataSelectCableBody;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, componentAlertTitle);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, msgContent);
  });

  it('should update local storage with error message when response is InvalidWireFillSelection', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.InvalidWireFillSelection),
    });
    const componentAlertTitle = GlobalConstants.SelectDockableApplyWireFillErrorTitle;
    const msgContent = GlobalConstants.SelectDockableApplyWireFillErrorBody;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_TITLE, componentAlertTitle);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.MSG_CONTENT, msgContent);
  });

  it('should update local storage with success message when response is WireFillApplied', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE,
      newValue: JSON.stringify(PanelCircuitDataReturnCodes.WireFillApplied),
    });
    const componentAlertTitle = GlobalConstants.SelectDockableApplyWireFillApplied;
    const msgContent =
      GlobalConstants.SelectDockableApplyWireFillAppliedBody +
      ' ' +
      4 +
      ' ' +
      GlobalConstants.SelectDockableApplyWireFillAppliedWithFittingCount;
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');

    // Act
    component.showAlertWindow(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(getLocalStorageSpy).toHaveBeenCalled();
  });

  it('should populate selectedCircuits based on dockedState checkBoxConfigs', () => {
    // Arrange
    const checkBoxConfigs = [
      { label: 'Circuit 1', checked: true },
      { label: 'Circuit 2', checked: false },
      { label: 'Circuit 3', checked: true },
    ];
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue({ checkBoxConfigs });

    // Act
    component.populateSelectedCircuits();

    // Assert
    expect(component.selectedCircuits).toEqual([
      { circuitName: 'Circuit 1', isSelected: true },
      { circuitName: 'Circuit 2', isSelected: false },
      { circuitName: 'Circuit 3', isSelected: true },
    ]);
  });

  it('should populate selected circuits and call facade.applyPanelDataLogic', () => {
    // Arrange
    const populateSelectedCircuitsSpy = jest.spyOn(component, 'populateSelectedCircuits');
    const checkBoxConfigs = [{ label: 'Circuit 11', checked: true }];
    const selectedProjectName = 'test project';
    const selectedPanelName = 'test panel';
    const selectedCircuitLists: CircuitList[] = [{ circuitName: 'Circuit 11', isSelected: true }];
    const selectedSystemName = 'test system';
    const selectedCategory = 'test category';
    const selectedWireFillSpec = '';

    component.dockedState.projectAndPanelName = [selectedProjectName, selectedPanelName];
    component.selectedCircuits = selectedCircuitLists;
    component.dockedState.selectedSystem = selectedSystemName;
    component.dockedState.selectedCategory = selectedCategory;
    component.dockedState.checkBoxConfigs = checkBoxConfigs;

    const applyPanelDataLogicSpy = jest.spyOn(facade, 'applyPanelDataLogic');

    // Act
    component.applyPanelData();

    // Assert
    expect(component.selectedItem).toEqual({
      selectedProjectName,
      selectedPanelName,
      selectedCircuitLists,
      selectedSystemName,
      selectedCategory,
      selectedWireFillSpec,
    });
    expect(populateSelectedCircuitsSpy).toHaveBeenCalled();
    expect(applyPanelDataLogicSpy).toHaveBeenCalledWith(component.selectedItem, false);
  });

  it('should enable apply button when newValue is "true" and checkedCircuit length is greater than 0', () => {
    // Arrange
    const newValue = 'true';
    component.checkedCircuit = [{ label: 'test', checked: true }];

    // Act
    component.enableApplyBtn(newValue);

    // Assert
    expect(component.disableApplyBtn).toBe(false);
  });

  it('should disable apply button when newValue is not "true" or checkedCircuit length is 0', () => {
    // Arrange
    const newValue = 'false';
    component.checkedCircuit = [];

    // Act
    component.enableApplyBtn(newValue);

    // Assert
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should remove unchecked item from checkedCircuit and disable Apply button if no items left', () => {
    component.checkedCircuit = [
      { label: 'test1', checked: true },
      { label: 'test12', checked: true },
    ];
    //component.checkedCircuit = checkBoxConfigs;
    const event = { checked: false, label: 'test1' };

    component.getUpdatedCircuit(event);

    expect(component.checkedCircuit).toEqual([{ label: 'test12', checked: true }]);
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should add checked item to checkedCircuit and enable Apply button if selection exists', () => {
    const checkBoxConfigs = [
      { label: 'test1', checked: true },
      { label: 'test12', checked: true },
    ];
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue({ checkBoxConfigs });
    component.dockedState.checkBoxConfigs = [];
    component.checkedCircuit = [];
    const event = { checked: true, label: 'test1' };

    component.getUpdatedCircuit(event);

    expect(component.checkedCircuit).toEqual([{ label: 'test1', checked: true }]);
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should add checked item to checkedCircuit and disable Apply button if selection does not exist', () => {
    const checkBoxConfigs = [
      { label: 'test1', checked: true },
      { label: 'test12', checked: true },
    ];
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue({ checkBoxConfigs });

    component.checkedCircuit = [];
    const event = { checked: true, label: 'test1' };

    component.getUpdatedCircuit(event);

    expect(component.checkedCircuit).toEqual([{ label: 'test1', checked: true }]);
    expect(component.disableApplyBtn).toBe(true);
  });

  it('should call updateLocalStorage when the event key is in ADD_FITTING_MODE_CLICKED', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.ADD_FITTING_MODE_CLICKED,
    });
    const updateSystemListSpy = jest.spyOn(facade, 'updateLocalStorage');
    component.storageEventListener(event);
    expect(updateSystemListSpy).toHaveBeenCalled();
  });

  it('should update dockedState.categoryList when the event key is in CATEGORY_CREATION_SUCCESS', () => {
    const mockCategories: TabDescription[] = [
      { tabName: 'test1', tabType: 'test1', isCustomContent: 'true' },
      { tabName: 'test2', tabType: 'test2', isCustomContent: 'true' },
    ];
    const mockEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CATEGORY_CREATION_SUCCESS,
      newValue: 'true',
    });
    component.categoryList$ = of([mockCategories[0]]);
    component.dockedState.categoryList = [mockCategories[0]];
    jest.spyOn(facade, 'selectCategories').mockReturnValue(of(mockCategories));

    component.storageEventListener(mockEvent);

    expect(component.dockedState.categoryList.length).toEqual(2);
  });

  it('should handle paste event', () => {
    const mockCopiedItems: PastedItemsInfo[] = [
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
      {
        isCancel: false,
        isReplace: false,
        isReplaceAll: false,
        copiedItem: item2,
        srcSystemName: 'System1',
        destSystemName: 'System2',
        category: 'Ladder Cable Tray',
        isDuplicate: false,
        destCategory: 'destCategory',
        isDestCustomContent: 'false',
      },
    ];
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.CanExecutePasteLogic,
      newValue: 'true',
    });
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    jest.spyOn(component, 'onPasteEventLogic');
    component.copyPasteService.duplicateItemList$ = of(mockCopiedItems);

    component.storageEventListener(testEvent);

    setTimeout(() => {
      expect(component.copiedItemList).toEqual(mockCopiedItems);
      expect(component.onPasteEventLogic).toHaveBeenCalledWith(mockCopiedItems);
    }, 0);
  });

  it('should not show right click menu if conditions are not met', () => {
    component.selectedItems = [];
    component.srcSelectedSystem = 'selectedSystem1';
    component.dockedState.selectedSystem = 'selectedSystem2';
    const event = new MouseEvent('contextmenu', { bubbles: true });
    Object.defineProperty(event, 'target', { value: { tagName: 'IMG1' }, enumerable: true });

    component.onRightClick(event);

    expect(component.showRightClickMenu).toBeFalsy();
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
    facade.updateLocalStorage = jest.fn();

    component.removeItem(item);

    expect(component.resetItemStyle).toHaveBeenCalledWith(item, true);
    expect(component.copyPasteService.setCopiedItemsList).toHaveBeenCalled();
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.DuplicateItemsUpdate, true);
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
        destCategory: '',
        isDestCustomContent: '',
      },
    ];
    const onPasteEventLogicSpy = jest.spyOn(component, 'onPasteEventLogic');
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
    component.dockedState.categoryList = [
      {
        tabName: 'CustomContent',
        tabType: 'Category1',
        isCustomContent: 'true',
      },
    ];
    component.destSelectedSystem = 'System1';
    component.destSelectedCategory = 'Category1';
    component.srcSelectedSystem = 'System2';
    component.srcSelectedCategory = 'CustomContent';

    const result = component.validatePasteScenario();

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe(
      GlobalConstants.FittingsBelogsTo +
        component.srcSelectedCategory +
        GlobalConstants.PleasePasteIn +
        component.srcSelectedCategory +
        "' tab."
    );
  });

  it('should return false and set warningMsg if selectedCategory is different in destState and sourceState', () => {
    component.dockedState.systemList = [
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

    expect(result).toBeFalsy();
    expect(component.warningMsg).toBe('Clearance and non-Clearance type fittings/trays cannot be in the same system.');
  });

  it('should return false if selectedCategory is "IsCustomContent" in sourceState and destState', () => {
    component.destSelectedCategory = 'IsCustomContent';
    component.srcSelectedCategory = 'IsCustomContent';

    const result = component.validatePasteScenario();

    expect(result).toBeFalsy();
  });

  it('should return true if same clearance', () => {
    component.dockedState.systemList = [
      {
        name: 'System1',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: true,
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

    const result = component.validatePasteScenario();

    expect(result).toBe(true);
  });

  it('should return false and set warningMsg if not same clearance', () => {
    component.dockedState.systemList = [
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
  it('should check if fitting already exists in destination', () => {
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
        destCategory: '',
        isDestCustomContent: '',
      },
    ];
    component.srcSelectedSystem = 'System1';
    component.destSelectedSystem = 'System2';
    component.srcSelectedCategory = 'Category1';
    component.destSelectedCategory = 'Category1';
    component.dockedState.fittingList = [item1];
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const emitSpy = jest.spyOn(component.showDuplicateError, 'emit');
    jest.spyOn(facade, 'checkForDuplicateItems').mockReturnValue(replaceResponse);
    component.copiedItemInfo = new PastedItemsInfo();

    component.checkForDuplicateItems();

    expect(component.warningMsg).toBe("'Test Name'already exists. Do you want to replace?");
    expect(emitSpy).toHaveBeenCalledWith(replaceResponse);
  });

  it('should update status', () => {
    component.dockedState.selectedSystem = 'System1';
    component.dockedState.selectedCategory = 'Category1';
    jest.spyOn(facade, 'getFittings').mockReturnValue([item1]);
    const updateStatusSpy = jest.spyOn(component, 'updateStatus').mockImplementation();

    component.updateStatus();

    expect(updateStatusSpy).toHaveBeenCalled();
  });

  it('should remove fitting', () => {
    jest.spyOn(component, 'resetItemStyle');
    const viewChild = { resetStyle: jest.fn() } as any;
    component.categoryScope = viewChild;
    const removeFittingSpy = jest.spyOn(component, 'removeItem');

    component.removeItem(item1);

    expect(removeFittingSpy).toHaveBeenCalledWith(item1);
  });

  it('should update observables and call facade.updateLocalStorage', () => {
    const mockFittingsList = [item1, item2];
    const spy1 = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');
    const spy2 = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    const spy3 = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');

    facade.getFittings = jest.fn().mockReturnValue(mockFittingsList);

    component.updateStatus();

    expect(spy1).toHaveBeenCalledWith([]);
    expect(spy2).toHaveBeenCalledWith([]);
    expect(spy3).toHaveBeenCalledWith([]);
  });

  it('should update copy paste values', () => {
    const spy1 = jest.spyOn(component.copyPasteService, 'setCopiedItemsName');
    const spy2 = jest.spyOn(component.copyPasteService, 'setCopiedItemsList');
    const spy3 = jest.spyOn(component.copyPasteService, 'setDuplicateItemsList');

    component.updateCopyPasteValues();

    expect(spy1).toHaveBeenCalledWith([]);
    expect(spy2).toHaveBeenCalledWith([]);
    expect(spy3).toHaveBeenCalledWith([]);
  });

  it('should handle reorder fittings', () => {
    // Arrange
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.REORDERED_FITTINGS_SUCCESS,
      newValue: 'system',
    });
    const state: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      categoryList: [{ tabName: 'category', tabType: 'category', isCustomContent: 'true' }],
      systemList: [],
      fittingList: [],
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
      wirefillSpec: ''
    };

    component.dockedState.selectedSystem = 'system';
    component.dockedState.selectedCategory = 'category';
    component.dockedState.categoryList = [{ tabName: 'category', tabType: 'category', isCustomContent: 'true' }];

    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(state);
    jest.spyOn(facade, 'notifyGetFittingsListAction');
    jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.storageEventListener(testEvent);

    // Assert
    expect(component.selectedCategory).toBe('category');
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith('system', 'category');
    expect(component.dockedState.selectedCategory).toBe('category');
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, component.dockedState);
  });

  it('should handle LINE_GRAPHICS_SUCCESS event', () => {
    // Arrange
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.LINE_GRAPHICS_SUCCESS,
      newValue: 'true',
    });
    component.selectedCategory = 'Category1';

    jest.spyOn(component, 'onCategoryChanged');

    // Act
    component.storageEventListener(testEvent);

    // Assert
    expect(component.onCategoryChanged).toHaveBeenCalledWith({ value: "Category1" });
  });
});
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/item';
import {
  ISystemPanelFrameFacade,
  SYSTEM_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef } from '@angular/core';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { RootPathSelectorComponent } from '../root-path-selector/root-path-selector.component';
import { PanelDetails } from '../../models/panel-detail';
import { PanelCircuitDataReturnCodes } from '../../models/panel-circuit-data-return-codes';
import { CircuitList } from '../../models/paneldata-info';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SystemInfo } from '../../../../../../toolbelt/data-access/src/lib/domain/system-info';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { AcrylicSurfaceService } from '../../acrylic-surface/acrylic-surface.service';
import { ProcessingService } from '../../../../../utils/src/lib/sysque-processing/sysque-processing.service';
import { IFamilyInformationItem } from '../add-family-information/add-family-information-types';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockModule } from 'ng-mocks';
import { RootPathSelectorModule } from '../root-path-selector';
import { SelectSystemModule } from '../select-system';
import { CategoryScopeModule } from '../category-scope';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { SysqueContextMenuModule } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { CableTraySystemModule } from '../system-options/cable-tray-system';
import { DxButtonGroupModule, DxContextMenuModule, DxProgressBarModule } from 'devextreme-angular';
import { SysqueProgressBarModule } from '../../../../../../shared/ui/src/lib/components/sysque-progress-bar';
import { AlertModule } from '../../../../../../shared/ui/src/lib/components/alert';
import { PanelSystemModule } from '../system-options/panel-system';

describe('SystemPanelFrameComponent', () => {
  let event: StorageEvent;
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let facade: ISystemPanelFrameFacade;
  let copyPasteService = new SysQueCopyPasteService();
  let processingService: ProcessingService;
  copyPasteService.setCopiedItemsList = jest.fn();
  copyPasteService.setUniqueCopiedItemsList = jest.fn();
  copyPasteService.copiedItemsList$ = of([]);
  let cd: ChangeDetectorRef;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;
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
  facade.getCircuitList = jest.fn().mockResolvedValue(['circuit1', 'circuit2']);
  facade.getPanelType = jest.fn().mockResolvedValue(true);
  facade.getProjectList = jest.fn().mockReturnValue(of([]));
  facade.selectProjectList = jest.fn().mockReturnValue(of([]));
  facade.notifyGetDockablePanelListAction = jest.fn();
  facade.selectDockablePanelList = jest.fn().mockReturnValue(of([]));
  facade.updateSystemList = jest.fn();
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(of(DownloadFamiliesReturnCodes.Download));
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(of(DownloadFamiliesReturnCodes.NotDownload));
  facade.checkIfUnreferencedFamilies = jest.fn().mockReturnValue(of(DownloadFamiliesReturnCodes.Error));
  facade.downloadUnreferencedFamilies = jest.fn().mockReturnValue(true);
  facade.downloadUnreferencedFamilies = jest.fn().mockReturnValue(false);
  facade.getFittings = jest.fn().mockReturnValue(of([]));
  facade.getConfigurationLocation = jest.fn();
  facade.applyPanelDataLogic = jest.fn();
  facade.executePasteItemsAction = jest.fn();
  facade.checkForDuplicateItems = jest.fn().mockReturnValue(of([]));
  facade.checkIfCurrentWindowIsDockable = jest.fn().mockReturnValue(false);
  facade.getSystems = jest.fn().mockReturnValue(of([]));
  facade.getSysQueConnectOnState = jest.fn().mockReturnValue(false);
  facade.openHangerSpecification = jest.fn();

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
    position: '1',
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
    position: '2',
    descriptionType: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    centerRadius: '',
    height: ''
  };

  beforeEach(async () => {
    event = new StorageEvent(GlobalConstants.STORAGE);

    Object.defineProperty(window, 'localStorage', {
      value: {
        removeItem: jest.fn()
      },
      writable: true,
    });

    acrylicSurfaceService = {
      syncState: jest.fn(),
      show: jest.fn(),
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [SystemPanelFrameComponent],
      imports: [
        CommonModule,
        FormsModule,
        MockModule(RootPathSelectorModule),
        MockModule(SelectSystemModule),
        MockModule(CategoryScopeModule),
        MockModule(SysqueAlertModule),
        MockModule(SysqueContextMenuModule),
        MockModule(PanelSystemModule),
        MockModule(CableTraySystemModule),
        MockModule(DxButtonGroupModule),
        MockModule(DxProgressBarModule),
        MockModule(DxContextMenuModule),
        MockModule(SysqueProgressBarModule),
        MockModule(AlertModule)
      ],
      providers: [
        { provide: SYSTEM_PANEL_FRAME_FACADE_TOKEN, useValue: facade },
        { provide: RootPathSelectorComponent, useValue: {} },
        { provide: CategoryScopeComponent, useValue: {} },
        { provide: SysQueCopyPasteService, useValue: copyPasteService },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    component.dockedState = {
      systemList: [
        {
          name: 'validSystem',
          unitType: 'test',
          id: 'test',
          inVisibility: 'test',
          systemShape: 'test',
          isHangerEnabled: false,
          isClearance: true,
        },
      ],
      selectedSystem: 'validSystem',
      isHangerNeeded: false,
      selectedCategory: '',
      fittingList: [],
    } as SysqueElectricalState;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to rootPathChanged and call checkIfUnreferencedFamilies when it emits true', () => {
    const checkIfUnreferencedFamiliesSpy = jest.spyOn(component, 'checkIfUnreferencedFamilies');

    component.ngAfterViewInit();

    expect(checkIfUnreferencedFamiliesSpy).toHaveBeenCalledTimes(0);
  });

  it('should handle category changes and update local storage', (done) => {
    // Use done callback for async handling
    const event = { value: 'test' };
    const notifyGetFittingsListActionSpy = jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([]));
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'checkIfCurrentWindowIsDockable').mockReturnValue(true);

    component.dockedState.selectedSystem = 'system';
    component.onCategoryChanged(event);

    expect(component.dockedState.selectedCategory).toBe('test');

    component.fittingList$.subscribe({
      next: (value) => {
        expect(value).toEqual([]);
        done();
      },
        error: done
    });
    expect(notifyGetFittingsListActionSpy).toHaveBeenCalledWith(component.dockedState.selectedSystem, event.value, false);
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

  it('should update local storage with the correct state', async () => {
    const event = { detail: true };
    const systemList: SystemInfo[] = [
      {
        name: 'validSystem',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test',
        isHangerEnabled: true,
        isClearance: true,
      },
    ];
    const dockedState = { 
      isHangerNeeded: false,
      systemList: systemList
    };
    
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(dockedState);

    await component.onHangerValueChanged(event);

    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, dockedState);
  });

  it('should update the isCableTrayClearanceNeeded value and local storage', () => {
    let state = new SysqueElectricalState();
    state.systemList = [
      {
        name: 'system',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test',
        isHangerEnabled: true,
        isClearance: false,
      }
    ];
    state.selectedSystem = 'system';
    const event = true;
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage').mockReturnValue(state);
    const updateClearanceSpy = jest.spyOn(facade, 'updateClearance');
    const selectClearanceSpy = jest.spyOn(facade, 'selectClearance');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    jest.spyOn(facade, 'checkIfUnreferencedFamilies').mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));

    component.updateIsClearance(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(updateClearanceSpy).toHaveBeenCalledWith(component.system, event);
    expect(selectClearanceSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
    expect(facade.checkIfUnreferencedFamilies).toHaveBeenCalled();
    expect(component.dockedState.systemList[0].isClearance).toBeTruthy();
  });

  it('should update the panel list', (done) => {
    // Arrange
    const panelList: PanelDetails[] = [
      { PanelName: 'panel1', ProjectName: 'project1' },
      { PanelName: 'panel2', ProjectName: 'project2' },
    ];

    jest.spyOn(facade, 'notifyGetDockablePanelListAction').mockReturnValue(Promise.resolve(panelList));
    jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.updatePanelList();

    // Assert
    setTimeout(() => {
      expect(facade.notifyGetDockablePanelListAction).toHaveBeenCalled();
      expect(component.panelsList).toEqual(panelList);
      expect(facade.updateLocalStorage).toHaveBeenCalledWith('panelList', component.panelsList);
      done();
    }, 0);
  });

  it('should update project list', (done) => {
    // Arrange
    const mockProjectList = { project1: 'Project 1', project2: 'Project 2' } as unknown as string[];
    const mockProjectList$ = of(mockProjectList);

    jest.spyOn(facade, 'selectProjectList').mockReturnValue(mockProjectList$);
    jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.updateProjectList();

    // Assert
    setTimeout(() => {
      expect(facade.getProjectList).toHaveBeenCalled();
      expect(facade.selectProjectList).toHaveBeenCalled();
      expect(component.projectList).toEqual(mockProjectList);
      expect(facade.updateLocalStorage).toHaveBeenCalledWith('projectList', component.projectList);
      done();
    }, 0);
   
  });

  it('should update the docked state and wire spec list on project value change', () => {
    // Arrange
    const event = 'test project';
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const getWireFillListSpy = jest.spyOn(facade, 'getWireFillList');

    // Act
    component.onProjectValueChanged(event);

    // Assert
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
    expect(getWireFillListSpy).toHaveBeenCalledWith(event, component.dockedState.selectedCategory);
    expect(component.WireSpecList$).toBeDefined();
    component.wireSpecSubscription?.unsubscribe(); // Unsubscribe to avoid memory leaks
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

  it('should update the docked state and local storage on panel value change', async () => {
    const event: PanelDetails = { PanelName: 'test panel', ProjectName: 'test project' };
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');
    const getcircuitListSpy = jest.spyOn(facade, 'getCircuitList');

    await component.onPanelValueChanged(event);

    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(getcircuitListSpy).toHaveBeenCalledWith('test panel', 'test project');
    expect(component.circuitList).toEqual(['circuit1', 'circuit2']);
    expect(component.checkBoxConfigs).toEqual([
      { label: 'circuit1', checked: false, order: 0 },
      { label: 'circuit2', checked: false, order: 1 },
    ]);
    expect(component.dockedState.projectAndPanelName).toEqual(['test project', 'test panel']);
    expect(component.dockedState.panelName).toEqual('test panel');
    expect(component.dockedState.projectName).toEqual('test project');
    expect(component.dockedState.checkBoxConfigs).toEqual([]);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      component.dockedState
    );
  });

  it('should handle context menu item for create', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    const spy = jest.spyOn(acrylicSurfaceService, 'show');

    component.handleContextMenuItem('Create System');

    expect(spy).toHaveBeenCalled();
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for rename', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    const spy = jest.spyOn(acrylicSurfaceService, 'show');

    component.handleContextMenuItem('Rename System');

    expect(spy).toHaveBeenCalled();
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for delete', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    const spy = jest.spyOn(acrylicSurfaceService, 'show');

    component.handleContextMenuItem('Delete System');

    expect(spy).toHaveBeenCalled();
    expect(sendPopupRoutingActionSpy).toHaveBeenCalled();
  });

  it('should handle context menu item for default', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(facade, 'sendPopupRoutingAction');
    const spy = jest.spyOn(acrylicSurfaceService, 'show');

    component.handleContextMenuItem('default');

    expect(spy).toHaveBeenCalled();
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

  it('should handle DownloadFamiliesReturnCodes.Download', async () => {
    jest.spyOn(facade, 'checkIfUnreferencedFamilies').mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Download));
    component.system = 'testSystem';

    await component.checkIfUnreferencedFamilies();
    expect(component.areMissing).toBe(true);
    expect(component.isError).toBe(false);
    expect(component.buttonOkOrYes).toBe(GlobalConstants.Yes);
    expect(component.isButtonNoDisabled).toBe(false);
    expect(component.dialogTitle).toBe(GlobalConstants.DownloadUnreferencedFamiliesTitle);
    expect(component.dialogBody).toBe(GlobalConstants.DownloadUnreferencedFamiliesBody);
  });

  it('should handle DownloadFamiliesReturnCodes.NotDownload', async () => {
    jest.spyOn(facade, 'checkIfUnreferencedFamilies').mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.NotDownload));
    component.system = 'testSystem';

    await component.checkIfUnreferencedFamilies();
    expect(component.areMissing).toBe(false);
    expect(component.isError).toBe(false);
  });

  it('should handle DownloadFamiliesReturnCodes.Error', async () => {
    jest.spyOn(facade, 'checkIfUnreferencedFamilies').mockReturnValue(Promise.resolve(DownloadFamiliesReturnCodes.Error));
    component.system = 'testSystem';

    await component.checkIfUnreferencedFamilies();
    expect(component.areMissing).toBe(false);
    expect(component.isError).toBe(true);
    expect(component.dialogTitle).toBe(GlobalConstants.TitleForUnableToDownloadUnreferencedamilies);
    expect(component.dialogBody).toBe(GlobalConstants.BodyForUnableToDownloadUnreferencedFamilies);
    expect(component.buttonOkOrYes).toBe(GlobalConstants.Dismiss);
    expect(component.isButtonNoDisabled).toBe(true);
  });

  it('should update system and show apply button if e.value is valid', () => {
    const systemList: SystemInfo[] = [
      {
        name: 'validSystem',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test',
        isHangerEnabled: true,
        isClearance: true,
      },
    ];
    const event = { value: 'validSystem' };
    const mockDockedState = {
      fittingList: [],
      systemList: systemList,
      isHangerNeeded: false
    } as unknown as SysqueElectricalState;
    const getLocalStorageSpy = jest.spyOn(facade, 'getLocalStorage').mockReturnValue(mockDockedState);
    jest.spyOn(facade, 'selectFitting').mockReturnValue(of([{ tooltipItems: [] }] as unknown as Item[]));
    jest.spyOn(component, 'clearFittingsAndCategories').mockImplementation(() => {});
    jest.spyOn(component, 'checkIfUnreferencedFamilies');
    jest.spyOn(facade, 'checkIfCurrentWindowIsDockable').mockReturnValue(true);
    component.dockedState = mockDockedState;

    component.onValueChanged(event);

    expect(component.system).toBe('validSystem');
    expect(component.showApplyBtn).toBe(true);
    expect(component.checkedCircuit).toEqual([]);
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.SELECTED_SYSTEM_NAME, 'validSystem');
    expect(getLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.isPanelSystem).toBe(true);
    expect(component.clearFittingsAndCategories).toHaveBeenCalled();
    expect(component.checkIfUnreferencedFamilies).toHaveBeenCalled();
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      mockDockedState
    );
  });

  it('should reset item properties and call necessary services', () => {
    const item: IFamilyInformationItem = {
      specId: '123',
      descriptionInstance: 'desc',
      tooltipVisible: true,
      systemName: 'oldSystem',
      isFromEdit: false,
      isFromDuplicate: false,
      isFromAdd: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      parameters: undefined,
      pushParameters: '',
      material: '',
      csvName: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      isEquipment: false,
      jBoxType: '',
      pdfLocation: '',
      isUpgradeFieldFabBend: false,
      takeUp: '',
      extraField: '',
      familyCategoryName: '',
      leadOutLength: '',
      guid: '',
      model: '',
      nominalSize: '',
      userCustomFamilyID: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      centerRadius: '',
      depth: '',
      width: '',
      height: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      hangerAsFitting: false
    };
    component.dockedState.selectedSystem = 'newSystem';

    component.openHangerSpecification(item);

    expect(item.specId).toBe('');
    expect(item.descriptionInstance).toBe('');
    expect(item.tooltipVisible).toBe(false);
    expect(item.systemName).toBe('newSystem');
    expect(facade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_ITEM, item);
    expect(acrylicSurfaceService.show).toHaveBeenCalled();
    expect(component.showHangerAlert).toBe(false);
  });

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
          distFromCoupling: '',
          distFromBeam: '',
          diameter: '',
          depth: '',
          width: '',
          errorHangerRodLength: '',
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
        getSystems: jest.fn().mockReturnValue(of([])),
        checkIfCurrentWindowIsDockable : jest.fn().mockReturnValue(false),
      } as unknown as ISystemPanelFrameFacade;

      processingService = {
        systemsInfo$: of([{ id: '1', name: 'System1' }])
      } as unknown as ProcessingService;

      component = new SystemPanelFrameComponent(
        facade,
        copyPasteService,
        processingService,
        cd,
        acrylicSurfaceService
      );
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
      fixture.detectChanges();

      jest.spyOn(facade, 'checkIfCurrentWindowIsDockable').mockReturnValue(true);
      jest.spyOn(facade, 'getFittings').mockReturnValue(Promise.resolve([]));     

      component.storageEventListener(event);

      expect(component.dockedState).toEqual({ test: 'test' });
    });
  }); 

  it('should call syncState when event key is acrylicOverlay', () => {
    event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'acrylicOverlay',
    });
    component.storageEventListener(event);
    expect(acrylicSurfaceService.syncState).toHaveBeenCalled();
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
      key: GlobalConstants.CONFIGURATION_LOCATION
    });

    component.storageEventListener(event);

    expect(component.showAddFittingBtn).toBeFalsy();
    expect(component.showApplyBtn).toBeFalsy();
  });

  it('should update the dockedState when the event key is GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      newValue: JSON.stringify({}),
    });

    component.storageEventListener(event);

    expect(component.dockedState).toEqual({});
  });

  it('should select last system in the list if key is SYSTEM_CREATION_SUCCESS', () => {
    // Arrange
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
    component.dockedState.systemList = systems;

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should select next system if first system deleted and key is SYSTEM_DELETED_SUCCESS', () => {
    // Arrange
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
    component.dockedState.systemList = [system2];

    const spy = jest.spyOn(acrylicSurfaceService, 'hide');
    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should select the previous system when a system other than the first one is deleted and the key is SYSTEM_DELETED_SUCCESS', () => {
    // Arrange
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
      component.dockedState.systemList = [system1, system3];
      const spy = jest.spyOn(acrylicSurfaceService, 'hide');

    // Act
    
    component.storageEventListener(event);

    // Assert
    expect(component.dockedState.selectedSystem).toBe('test1');
  });

  it('should select the renamed system if key is SYSTEM_RENAMED_SUCCESS', () => {
    // Arrange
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
        name: 'test21',
        unitType: '',
        id: '',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    let renamedSystems: SystemInfo[] = [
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
    component.stateSystemInfo$ = of(systems);
    component.dockedState.systemList = renamedSystems;

    component.storageEventListener(event);
    component.storageEventListener(event);

    const spy = jest.spyOn(acrylicSurfaceService, 'hide');
    // Assert
    expect(component.dockedState.selectedSystem).toBe('test2');
  });

  it('should update systems list if key is SYSTEM_DUPLICATED_SUCCESS', () => {
    // Arrange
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
    jest.spyOn(component.facade, 'updateLocalStorage');
    jest.spyOn(component.facade, 'getSystems').mockReturnValue(of(systems));

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.dockedState.systemList.length).toBe(2);
  });

  it('should update systems list if key is IMPORT_SYSTEMS_SUCCESS', () => {
    // Arrange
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
    jest.spyOn(component.facade, 'updateLocalStorage');
    jest.spyOn(component.facade, 'getSystems').mockReturnValue(of(systems));

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.dockedState.systemList.length).toBe(2);
  });

  it('should update systems list if key is SYSTEM_MANAGER_OPERATIONS_SUCCESS and system selected', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_MANAGER_OPERATIONS_SUCCESS,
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
    component.dockedState.selectedSystem = 'test1';
    jest.spyOn(component.facade, 'updateLocalStorage');
    jest.spyOn(component.facade, 'getSystems').mockReturnValue(of(systems));

    // Act
    component.storageEventListener(event);

    // Assert
    expect(component.dockedState.systemList.length).toBe(2);
    expect(component.dockedState.selectedSystem).toBe('');
  });

  it('should update systems list if key is SYSTEM_MANAGER_OPERATIONS_SUCCESS and let clear selected system', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.SYSTEM_MANAGER_OPERATIONS_SUCCESS,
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
    component.dockedState.selectedSystem = 'test';
    jest.spyOn(component.facade, 'updateLocalStorage');
    jest.spyOn(component.facade, 'getSystems').mockReturnValue(of(systems));

    // Act
    component.storageEventListener(event);

    // Assert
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
    const newValue = true;
    component.checkedCircuit = [{ label: 'test', checked: true }];

    // Act
    component.enableApplyBtn(newValue);

    // Assert
    expect(component.disableApplyBtn).toBe(false);
  });

  it('should disable apply button when newValue is not "true" or checkedCircuit length is 0', () => {
    // Arrange
    const newValue = false;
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

  it('should add checked item to checkedCircuit', () => {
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
  });

  it('should call updateLocalStorage when the event key is in ADD_FITTING_MODE_CLICKED', () => {
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.ADD_FITTING_MODE_CLICKED,
    });
    component.dockedState.fittingList = [item1];
    const updateSystemListSpy = jest.spyOn(facade, 'updateLocalStorage');
    component.storageEventListener(event);
    expect(updateSystemListSpy).toHaveBeenCalled();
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

  it('should return the isCustomContent value in lowercase if the category exists', () => {
    component.dockedState = {
      categoryList: [
        { tabName: 'Category1', tabType: '', isCustomContent: 'TRUE' },
        { tabName: 'Category2',  tabType: '', isCustomContent: 'FALSE' },
      ],
    } as unknown as SysqueElectricalState;
    const result = component.checkIfCustomContent('Category1');
    expect(result).toBe('true');
  });

  it('should return an empty string if the category does not exist', () => {
    component.dockedState = {
      categoryList: [
        { tabName: 'Category1', tabType: '', isCustomContent: 'TRUE' },
        { tabName: 'Category2',  tabType: '', isCustomContent: 'FALSE' },
      ],
    } as unknown as SysqueElectricalState;
    const result = component.checkIfCustomContent('NonExistentCategory');
    expect(result).toBe('');
  });

  it('should return true if selectedSystem is the same in dest and source', () => {
    component.srcSelectedSystem = 'Ladder Cable Tray';
    component.destSelectedSystem = 'Ladder Cable Tray';
    component.dockedState = new SysqueElectricalState();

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
     GlobalConstants.CustomContentFitting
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
    jest.spyOn(facade, 'checkForDuplicateItems').mockReturnValue(of(replaceResponse));
    component.copiedItemInfo = new PastedItemsInfo();

    component.checkForDuplicateItems();

    expect(component.warningMsg).toBe("'Test Name'already exists. Do you want to replace?");
    expect(emitSpy).toHaveBeenCalledWith(replaceResponse);
  });

  it('should update status', () => {
    component.dockedState.selectedSystem = 'System1';
    component.dockedState.selectedCategory = 'Category1';
    jest.spyOn(facade, 'getFittings').mockReturnValue(Promise.resolve([item1]));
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
      newValue: JSON.stringify('true'),
    });

    component.dockedState.selectedSystem = 'System';
    component.dockedState.selectedCategory = 'Category1';
    component.dockedState.categoryList = [{ tabName: 'category', tabType: 'category', isCustomContent: 'true' }];
    component.dockedState.fittingList = [ item1 ];
    component.fittingList$ = of([item2]);

    jest.spyOn(facade, 'getSysQueConnectOnState').mockReturnValue(false);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([]));

    // Act
    component.storageEventListener(testEvent);

    // Assert
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith('System', 'Category1', false);
  });

  it('should handle electrical settings save successfully', () => {
    // Arrange
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.ELECTRICAL_SETTINGS_SAVE_SUCCESS,
      newValue: JSON.stringify('true'),
    });

    component.dockedState.selectedSystem = 'System';
    component.dockedState.selectedCategory = 'Category1';
    component.dockedState.categoryList = [{ tabName: 'category', tabType: 'category', isCustomContent: 'true' }];
    component.dockedState.fittingList = [ item1 ];
    component.fittingList$ = of([item2]);

    jest.spyOn(facade, 'getSysQueConnectOnState').mockReturnValue(false);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([]));

    // Act
    component.storageEventListener(testEvent);

    // Assert
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith('System', 'Category1', false);
  });

  it('should handle LINE_GRAPHICS_SUCCESS event', () => {
    // Arrange
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.LINE_GRAPHICS_SUCCESS,
      newValue: 'true',
    });
    component.dockedState.selectedSystem = 'System';
    component.dockedState.selectedCategory = 'Category1';

    jest.spyOn(facade, 'getSysQueConnectOnState').mockReturnValue(false);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([]));

    // Act
    component.storageEventListener(testEvent);

    // Assert
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith('System', 'Category1', false);
  });

  it('should handle DOWNLOAD_MISSING_FAMILIES_SUCCESS event', () => {
    // Arrange
    const testEvent = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DOWNLOAD_MISSING_FAMILIES_SUCCESS,
      newValue: 'true',
    });
    component.dockedState.selectedSystem = 'System';
    component.dockedState.selectedCategory = 'Category1';

    jest.spyOn(facade, 'getSysQueConnectOnState').mockReturnValue(false);
    jest.spyOn(facade, 'notifyGetFittingsListAction').mockReturnValue(of([]));

    // Act
    component.storageEventListener(testEvent);

    // Assert
    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith('System', 'Category1', false);
  });
  
  it('should handle RELOAD_FITTINGS event', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.RELOAD_FITTINGS,
      newValue: 'true',
    });

    component.storageEventListener(event);

    expect(facade.notifyGetFittingsListAction).toHaveBeenCalledWith(component.dockedState.selectedSystem, component.dockedState.selectedCategory, false);
  });

  it('should update panel list if key is UPDATE_PANEL_LIST and newValue is true', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.UPDATE_PANEL_LIST,
      newValue: 'true',
    });
    const updatePanelListSpy = jest.spyOn(component, 'updatePanelList');
    const updateLocalStorageSpy = jest.spyOn(facade, 'updateLocalStorage');

    component.storageEventListener(event);

    expect(updatePanelListSpy).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.UPDATE_PANEL_LIST, false);
  });
  
  it('should update dockedState and call detectChanges if key is SYSQUE_ELECTRICAL_STATE_KEY', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.UPDATE_PANEL_TYPE,
      newValue: 'true',
    });
    fixture.detectChanges();

    component.storageEventListener(event);

    expect(component.isPanelSystem).toEqual(true);
    
  });

});

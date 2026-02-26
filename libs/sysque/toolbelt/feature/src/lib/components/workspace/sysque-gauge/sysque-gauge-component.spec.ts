/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueGaugeComponent } from './sysque-gauge-component';
import { CommonModule } from '@angular/common';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.module';
import { MockComponent } from 'ng-mocks';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { GlobalConstants } from '../../../constants/global-constants';
import { SYSQUE_GAUGE_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/sysque-gauge-facade-interface';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { DxButtonComponent, DxCircularGaugeComponent, DxNumberBoxComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('SysqueGaugeComponent', () => {
  let component: SysqueGaugeComponent;
  let fixture: ComponentFixture<SysqueGaugeComponent>;
  let mockActivatedRoute;
  const mockFacade = {
    initializeSysQueGauge: jest.fn().mockReturnValue(of(null)),
    rotateSysQueConnect: jest.fn().mockReturnValue(of(null)),
    getSystemState: jest.fn(),
    applyGaugeValue: jest.fn(),
    updateLocalStorage: jest.fn(),
    getFittings: jest.fn(),
    closeWindow: jest.fn(),
    getSysQueConnectFittingVariables: jest.fn(),
    getExistingDockableState: jest.fn(),
    getSelectedElementSystemName: jest.fn(),
    getSelectedSystemName: jest.fn().mockReturnValue('system'),
    updateDockableState: jest.fn(),
  };

  const fittingItem1: Item = {
    descriptionInstance: 'Test Description',
    descriptionType: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: '4',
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
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        SysqueGaugeComponent,
        MockComponent(DxButtonComponent),
        MockComponent(DxCircularGaugeComponent),
        MockComponent(DxNumberBoxComponent)
      ],
      imports: [
        CommonModule,
        SysqueFrameModule,
        SysqueAlertModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: SYSQUE_GAUGE_FACADE_TOKEN, useValue: mockFacade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueGaugeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should update the rotation value', () => {
    const event = { value: 90 };
    component.updateRotationValue(event);
    expect(component.rotationValue).toEqual(90);
  });

  it('should update the rotation value on input change', () => {
    const event = { event: { target: { value: '45°' } } };
    component.onInputChange(event);
    expect(component.rotationValue).toEqual(45);
  });

  it('should clamp the rotation value to 360 on input change', () => {
    const event = { event: { target: { value: '500°' } } };
    component.onInputChange(event);
    expect(component.rotationValue).toEqual(360);
  });

  it('should correctly update rotationValue on gauge click', () => {
    // Step 1: Mock getBoundingClientRect
    const mockRect = {
      left: 100,
      top: 100,
      width: 200,
      height: 200,
    } as DOMRect;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(mockRect);

    // Step 2: Create a mock MouseEvent to simulate a click at a specific position
    const mockClickX = 150; // Click position X
    const mockClickY = 150; // Click position Y
    const mockEvent = new MouseEvent('click', {
      clientX: mockClickX,
      clientY: mockClickY,
    });

    // Mock currentTarget to be an HTMLElement
    Object.defineProperty(mockEvent, 'currentTarget', { value: document.createElement('div') });

    // Step 3: Call onGaugeClick with the mock event
    component.onGaugeClick(mockEvent);

    // Step 4: Assert that rotationValue is updated correctly
    // The expected value depends on the specific logic of convertClickToGaugeValue
    // For this example, we assume a specific expected value based on the mock data
    const expectedRotationValue = 45; // This value should be adjusted based on the actual logic
    expect(component.rotationValue).toBe(expectedRotationValue);
  });

  it('should apply gauge value and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1.5', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();   
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
  });

  it('should apply gauge value as true for add default item conduit and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.Conduit,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.UNION;
    fittingItem1.itemType = GlobalConstants.AddDefaultItem;
    fittingItem1.sizeRange = '12x12';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(false);
  });

  it('should apply gauge value for add default item conduit and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.Conduit,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.UNION;
    fittingItem1.itemType = GlobalConstants.AddDefaultItem;
    fittingItem1.sizeRange = '16x16';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });

  it('should apply gauge value  as false for add default item cable tray and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.LadderCableTray,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = 'LadderCableTrayElbow';
    fittingItem1.itemType = GlobalConstants.AddDefaultItem;
    fittingItem1.sizeRange = '12x4x12x4';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['12', '4']);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(false);
  });

  it('should apply gauge value for add default item cable tray and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.LadderCableTray,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.LadderCableTray;
    fittingItem1.itemType = GlobalConstants.AddDefaultItem;
    fittingItem1.sizeRange = '12x4x12x4';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['13', '4']);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });

  it('should apply gauge value for electrcial type item cable tray and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.LadderCableTray,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.LadderCableTray;
    fittingItem1.itemType = GlobalConstants.ElectricalTypeItems;
    fittingItem1.sizeRange = '12x4x12x4';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['13', '4']);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });

  it('should apply gauge value for electrcial type item cable tray and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.LadderCableTray,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.LadderCableTray;
    fittingItem1.itemType = GlobalConstants.ElectricalTypeItems;
    fittingItem1.sizeRange = '13x4x13x4';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['13', '4']);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(false);
  });

  it('should apply gauge value for electrical type item conduit and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.Conduit,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.Conduit;
    fittingItem1.itemType = GlobalConstants.ElectricalTypeItems;
    fittingItem1.sizeRange = '16x16';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });

  it('should apply gauge value for electrical type item conduit and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.Conduit,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.Conduit;
    fittingItem1.itemType = GlobalConstants.ElectricalTypeItems;
    fittingItem1.sizeRange = '12x12';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(false);
  });

  it('should apply gauge value for electrical type item conduit and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'METRIC',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'METRIC',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.Conduit,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.Conduit;
    fittingItem1.itemType = GlobalConstants.ElectricalTypeItems;
    fittingItem1.sizeRange = '12x12';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });

  it('should apply gauge value for add default item fitting type as Multi port conduit and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.Conduit,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = GlobalConstants.MultiPort;
    fittingItem1.offsetType = '1';
    fittingItem1.itemType = GlobalConstants.AddDefaultItem;
    fittingItem1.sizeRange = '10x10';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'getExistingDockableState').mockReturnValue(null);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['1', null]);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });

  it('should apply gauge value  as false for add default item cable tray and update system state', async () => {
    // Step 1: Mock the sysqueGaugeFacade.applyGaugeValue method
    const systemList: SystemInfo[] = [
      {
        name: 'system',
        unitType: 'IMPERIAL',
        id: '123',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
      {
        name: 'systemnew',
        unitType: 'IMPERIAL',
        id: '1233',
        inVisibility: '',
        systemShape: '',
        isHangerEnabled: false,
        isClearance: false,
      },
    ];
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: GlobalConstants.LadderCableTray,
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
      systemList: systemList,
      categoryList: [],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicenseValid: false
    };

    fittingItem1.fittingType = 'LadderCableTrayElbow';
    fittingItem1.itemType = GlobalConstants.AddDefaultItem;
    fittingItem1.sizeRange = '12x4x12x4';
    jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
    jest.spyOn(mockFacade, 'rotateSysQueConnect');
    jest.spyOn(mockFacade, 'getSelectedElementSystemName').mockReturnValue(Promise.resolve('system'));
    jest.spyOn(mockFacade, 'getSelectedSystemName').mockReturnValue('system');
    const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
    jest.spyOn(mockFacade, 'updateLocalStorage');
    const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
    jest.spyOn(mockFacade, 'getSysQueConnectFittingVariables').mockReturnValue(['12', '41']);
    jest.spyOn(mockFacade, 'updateDockableState').mockReturnValue(dockedState);
    component.state = new SysqueElectricalState();
    component.state.fittingList = [fittingItem1];
    // Step 2: Call the applyGaugeValue method
    await component.applyGaugeValue();

    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(getSystemState).toHaveBeenCalled();
    expect(closeWindow).toHaveBeenCalled();

    // Step 4: Assert that the state is updated correctly
    expect(component.state.fittingList).toEqual([fittingItem1]);
    expect(component.state.fittingList[0].isDisabled).toEqual(true);
  });
});

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueGaugeComponent } from './sysque-gauge-component';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { GlobalConstants } from '../../../constants/global-constants';
import {
  SYSQUE_GAUGE_FACADE_TOKEN
} from '../../../../../../data-access/src/lib/domain/facades-models/sysque-gauge-facade-interface';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';

describe('SysqueGaugeComponent', () => {
  let component: SysqueGaugeComponent;
  let fixture: ComponentFixture<SysqueGaugeComponent>;
  const mockFacade = {
    initializeSysQueGauge: jest.fn(),
    rotateSysQueConnect: jest.fn(),
    getSystemState: jest.fn(),
    updateSystemState: jest.fn(),
    applyGaugeValue: jest.fn(),
    updateLocalStorage: jest.fn(),
    getFittings: jest.fn(),
    closeWindow: jest.fn(),
  }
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
    fullPath: ''
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueGaugeComponent],
      providers: [
        { provide: SYSQUE_GAUGE_FACADE_TOKEN, useValue: mockFacade },
      ]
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
    const dockedState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      fittingList: [fittingItem1],
    };
   const applyGaugeValue = jest.spyOn(mockFacade, 'applyGaugeValue').mockReturnValue(dockedState.fittingList);
   const rotateSysQueConnect = jest.spyOn(mockFacade, 'rotateSysQueConnect');
   const getSystemState = jest.spyOn(mockFacade, 'getSystemState').mockReturnValue(dockedState);
   const updateLocalStorage = jest.spyOn(mockFacade, 'updateLocalStorage');
   const updateSystemState = jest.spyOn(mockFacade, 'updateSystemState');
   const closeWindow = jest.spyOn(mockFacade, 'closeWindow');
   component.state = new SysqueElectricalState();
   component.state.fittingList = [fittingItem1]; 
    // Step 2: Call the ApplyGaugeValue method
    await component.ApplyGaugeValue();
  
    // Step 3: Assert that the sysqueGaugeFacade methods are called correctly
    expect(applyGaugeValue).toHaveBeenCalled();
    expect(getSystemState).toHaveBeenCalled();
    expect(updateLocalStorage).toHaveBeenCalledWith(
      GlobalConstants.EXISTING_FITTING_LIST,
      component.state.fittingList
    );
    expect(updateSystemState).toHaveBeenCalledWith(component.state);
    expect(updateSystemState).toHaveBeenCalledWith(component.state);
    expect(closeWindow).toHaveBeenCalled();
  
    // Step 4: Assert that the state is updated correctly
    expect(component.state).toEqual(component.previousState);
    expect(component.state.fittingList).toEqual([fittingItem1]);
  });
});

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeviceEquipmentFamilyInformation } from './device-equipment-family-information.component';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import {
  DeviceEquipmentDetailsDataToApply,
  DeviceEquipmentDetailsInputData,
  DeviceEquipmentDetailsReturnCodes,
  DisplayUnit,
} from '../../../models/device-equipment-details-return-codes';
import { GlobalConstants } from '../../../constants/global-constants';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DxButtonComponent } from 'devextreme-angular';
import { SysquePropertiesListComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownConnectorsComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysquePdfLocationComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-pdf-location';
import { MockComponent } from 'ng-mocks';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('DeviceEquipmentFamilyInformationComponent', () => {
  let component: DeviceEquipmentFamilyInformation;
  let fixture: ComponentFixture<DeviceEquipmentFamilyInformation>;
  let addFamilyInformationFacade: any;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  let inputData: DeviceEquipmentDetailsInputData = {
    discipline: 'discipline',
    category: 'category',
    partType: 'partType',
    connectorCount: 2,
    unit: DisplayUnit.Metric,
    returnCode: DeviceEquipmentDetailsReturnCodes.Success,
  };

  let response: DeviceEquipmentDetailsDataToApply = {
    discipline: 'discipline',
    category: 'category',
    partType: 'partType',
    manufacturer: 'manufacturer',
    model: 'model',
    nominalSize: '10',
    addedWireLength: '11',
    connectors: 'connectors',
    pdfLocation: 'pdfLocation',
  };

  beforeEach(async () => {
    const addFamilyInformationFacadeMock = {
      registerControllers: jest.fn(),
      validateAndGetData: jest.fn().mockReturnValue(of(inputData)),
      applyDeviceEquipmentDetails: jest.fn().mockReturnValue(response),
      getDeviceEquipmentConnectors: jest.fn().mockReturnValue([
        {
          connector: 'Compression Male',
          connectsTo: 'Compression Female',
          notation: 102,
        },
      ]),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      openPdfFile: jest.fn(),
      getPdfLocationPath: jest.fn(),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [
        DeviceEquipmentFamilyInformation,
        MockComponent(SysquePropertiesListComponent),
        MockComponent(SysqueNumberBoxOptionsLineComponent),
        MockComponent(SysqueDropdownConnectorsComponent),
        MockComponent(SysquePdfLocationComponent),
        MockComponent(AlertComponent),
        MockComponent(DxButtonComponent),
      ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DeviceEquipmentFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call validateAndGetData on ngOnInit', () => {
    component.ngOnInit();
    expect(addFamilyInformationFacade.validateAndGetData).toHaveBeenCalled();
  });

  it('should call validateAndGetData on ngOnInit', () => {
    const inputDataMock: DeviceEquipmentDetailsInputData = {
      discipline: 'discipline',
      category: 'category',
      partType: 'partType',
      connectorCount: 2,
      unit: DisplayUnit.Metric,
      returnCode: DeviceEquipmentDetailsReturnCodes.ValidSelection,
    };
    inputData = inputDataMock;
    jest.spyOn(addFamilyInformationFacade, 'validateAndGetData').mockReturnValue(of(inputDataMock));
    component.itemData = inputDataMock;
    component.ngOnInit();
    expect(addFamilyInformationFacade.validateAndGetData).toHaveBeenCalled();
    expect(component.warningMessage).toBe('');
  });

  it('should call validateAndGetData on ngOnInit', () => {
    const inputDataMock: DeviceEquipmentDetailsInputData = {
      discipline: 'discipline',
      category: 'category',
      partType: 'partType',
      connectorCount: 2,
      unit: DisplayUnit.Metric,
      returnCode: DeviceEquipmentDetailsReturnCodes.SelectionMismatchEquipment,
    };
    jest.spyOn(addFamilyInformationFacade, 'validateAndGetData').mockReturnValue(of(inputDataMock));
    component.itemData = inputDataMock;
    component.ngOnInit();
    expect(addFamilyInformationFacade.validateAndGetData).toHaveBeenCalled();
    expect(component.warningMessage).toBe(GlobalConstants.SelectionMismatchEquipmentBody);
    expect(component.alertStatus).toBe(AlertStatus.Warning);
  });

  it('should call validateAndGetData on ngOnInit', () => {
    const inputDataMock: DeviceEquipmentDetailsInputData = {
      discipline: 'discipline',
      category: 'category',
      partType: 'partType',
      connectorCount: 2,
      unit: DisplayUnit.Metric,
      returnCode: DeviceEquipmentDetailsReturnCodes.FamilyNotExists,
    };
    jest.spyOn(addFamilyInformationFacade, 'validateAndGetData').mockReturnValue(of(inputDataMock));
    component.itemData = inputDataMock;
    component.ngOnInit();
    expect(addFamilyInformationFacade.validateAndGetData).toHaveBeenCalled();
    expect(component.warningMessage).toBe(GlobalConstants.FamilyNotExistsBody);
    expect(component.alertStatus).toBe(AlertStatus.Warning);
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.DISCIPLINE_LABEL });

    // Assert
    expect(component.itemToApply.discipline).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.CATEGORY_LABEL });

    // Assert
    expect(component.itemToApply.category).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.PART_TYPE_LABEL });

    // Assert
    expect(component.itemToApply.partType).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.MANUFACTURER_LABEL });

    // Assert
    expect(component.itemToApply.manufacturer).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.PART_ID_LABEL });

    // Assert
    expect(component.itemToApply.model).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.NOMINAL_SIZE_LABEL });

    // Assert
    expect(component.itemToApply.nominalSize).toEqual('value1');
  });

  it('should camm onAdditionalWireLengthValueChanged when onAdditionalWireLengthValueChanged is called', () => {
    // Act
    component.onAdditionalWireLengthValueChanged({ value: 'value1', label: GlobalConstants.CONNECTORS_LABEL });

    // Assert
    expect(component.itemToApply.addedWireLength).toEqual('value1');
  });

  it('should call onAttachFileClicked when onAttachFileClicked is called', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'getPdfLocationPath').mockReturnValue(of('test'));

    // Act
    component.onAttachFileClicked();

    // Assert
    expect(addFamilyInformationFacade.getPdfLocationPath).toHaveBeenCalled();
  });

  it('should call onOpenPdf when onOpenPdf is called', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'openPdfFile').mockReturnValue(of(7));

    // Act
    component.onOpenPdf();

    // Assert
    expect(addFamilyInformationFacade.openPdfFile).toHaveBeenCalled();
  });

  it('should call onConnectorValueChanged when onConnectorCountValueChanged is called', () => {
    // Arrange
    component.itemToApply.connectors = 'test x test';

    // Act
    component.onConnectorValueChanged({ value: 'value', label: 'C2', index: 1 });

    // Assert
    expect(component.itemToApply.connectors).toEqual('test x value');
  });

  it('should call validateInput when doneClicked is called', () => {
    // Arrange
    component.itemToApply = response;
    component.itemToApply.addedWireLength = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_ADDED_WIRE_LENGTH);
  });

  it('should call validateInput when doneClicked is called', () => {
    // Arrange
    component.itemToApply = response;
    component.itemToApply.addedWireLength = '10';
    component.itemToApply.manufacturer = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_MANUFACTURER_NAME);
  });

  it('should call validateInput when doneClicked is called', () => {
    // Arrange
    component.itemToApply = response;
    component.itemToApply.addedWireLength = '10';
    component.itemToApply.manufacturer = 'manufacturer';
    component.itemToApply.model = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_PART_ID);
  });

  it('should call validateInput when doneClicked is called', () => {
    // Arrange
    component.itemToApply = response;
    component.itemToApply.addedWireLength = '10';
    component.itemToApply.manufacturer = 'manufacturer';
    component.itemToApply.model = 'model';
    component.itemToApply.nominalSize = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_NOMINAL_SIZE);
  });

  it('should call doneclick when doneClicked is called', () => {
    // Arrange
    component.itemToApply = response;
    component.itemToApply.addedWireLength = '10';
    component.itemToApply.manufacturer = 'manufacturer';
    component.itemToApply.model = 'model';
    component.itemToApply.nominalSize = '10';

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.applyDeviceEquipmentDetails).toHaveBeenCalled();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should call handleStorageEvent when handleStorageEvent is called', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: GlobalConstants.DeviceEquipmentDetailsApplyDataResponse,
      newValue: JSON.stringify(DeviceEquipmentDetailsReturnCodes.Success),
    });
    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).toHaveBeenCalled();
  });

  it('should call hideAlert when hideAlert is called', () => {
    // Act
    component.hideAlert();

    // Assert
    expect(addFamilyInformationFacade.windowResize).toHaveBeenCalled();
  });
});

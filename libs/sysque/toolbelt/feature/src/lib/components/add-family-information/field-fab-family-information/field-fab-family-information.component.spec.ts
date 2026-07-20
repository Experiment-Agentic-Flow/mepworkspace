/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldFabFamilyInformation } from './field-fab-family-information.component';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { IFamilyInformationItem, Parameters } from '../add-family-information-types';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { Subscription, of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysquePropertiesListComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownServiceTypeComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-service-type';
import { SysqueDropdownConnectorsComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueDatagridSizeRangeComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-datagrid-size-range';
import { SysquePdfLocationComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-pdf-location';
import { LineGraphicsComponent } from '../line-graphics';
import { SysQueContextMenuComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { CreateServiceTypeComponent } from '../create-service-type';
import { DeleteServiceTypeComponent } from '../delete-service-type';
import { CommonModule } from '@angular/common';
import { DxButtonComponent, DxTabPanelComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';

describe('FieldFabFamilyInformation', () => {
  let component: FieldFabFamilyInformation;
  let fixture: ComponentFixture<FieldFabFamilyInformation>;
  let addFamilyInformationFacade: any;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;

  const item = {
    descriptionInstance: '',
    descriptionType: '',
    id: '',
    isDefault: false,
    displayPosition: '',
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
    depth: '',
    width: '',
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
    defaultFor: '',
    position: '',
    specId: '',
    imageDescriptionType: ImageDescriptionType.INN,
    itemPath: '',
    systemName: '',
    isFromEdit: false,
    isFromDuplicate: false,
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
  } as IFamilyInformationItem;

  const response = {
    Data: {
      ServiceTypes: [],
      ElectricalType: '',
      IsClearence: false,
      PartType: '',
      FittingType: '',
      Angle: '',
      IsWall: false,
      BendType: '',
      ConnectorCount: 0,
      ServiceTypeColor: '',
      LineWeight: '',
      LinePattern: '',
      Length: '',
    },
    ReturnCode: 0,
    DialogType: 0,
  };

  beforeEach(() => {
    const addFamilyInformationFacadeMock = {
      registerControllers: jest.fn(),
      convertFieldFabStringToSysqueSizeRangeVM: jest.fn(),
      convertSysqueSizeRangeItemsVMToFieldFab: jest.fn(),
      convertFeetToMm: jest.fn(),
      convertMmToFeet: jest.fn(),
      getFamilyInformationItem: jest.fn().mockReturnValue(item),
      getFamilyInformationResponse: jest.fn().mockReturnValue(response),
      getConduitConnectors: jest.fn(),
      saveFamilyInformationInXml: jest.fn(),
      updateItem: jest.fn(),
      openPdfFile: jest.fn(),
      getPdfLocationPath: jest.fn(),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn(),
      getPatterns: jest.fn(),
      applyChangesForLineGraphics: jest.fn(),
      applyCreateServiceTypeChanges: jest.fn(),
      saveServiceType: jest.fn(),
      applyDeleteServiceTypeChanges: jest.fn(),
      deleteServiceType: jest.fn(),
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
      setItemToAdd: jest.fn(),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [
        FieldFabFamilyInformation,
        MockComponent(SysquePropertiesListComponent),
        MockComponent(SysqueNumberBoxOptionsLineComponent),
        MockComponent(SysqueDropdownServiceTypeComponent),
        MockComponent(SysqueDropdownConnectorsComponent),
        MockComponent(SysqueToggleButtonComponent),
        MockComponent(SysqueTextBoxDescriptionComponent),
        MockComponent(SysqueDatagridSizeRangeComponent),
        MockComponent(SysquePdfLocationComponent),
        MockComponent(DxButtonComponent),
        MockComponent(DxTabPanelComponent),
        MockComponent(AlertComponent),
        MockComponent(LineGraphicsComponent),
        MockComponent(CreateServiceTypeComponent),
        MockComponent(DeleteServiceTypeComponent),
        MockComponent(SysQueContextMenuComponent),
      ],
      imports: [CommonModule],
      providers: [
        { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FieldFabFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.spyOn(component as any, 'setFamilyInformationData').mockImplementation(() => {});
    jest.spyOn(component as any, 'handleMessages').mockImplementation(() => {});
    jest.spyOn(component as any, 'initData').mockImplementation(() => {});
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct initial properties', () => {
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe('');
  });

  it('should initialize connectors correctly', () => {
    // Arrange
    const mockConnectors = [{ connector: 'Connector1' }, { connector: 'Connector2' }];
    jest.spyOn(addFamilyInformationFacade, 'getConduitConnectors').mockReturnValue(mockConnectors);

    component.item = item;
    ((component.item.connectorCount = 2), (component.item.connectors = 'Connector1 x Connector2'));
    component.connectorsItems = [];

    // Act
    component.connectorsInit();

    // Assert
    expect(component.connectorsTitle).toBe(GlobalConstants.CONNECTORS_LABEL);
    expect(component.areConnectorsVisible).toBe(true);
    expect(component.connectorsItems.length).toBe(2);
    expect(component.connectorsItems[0].label).toBe('C1');
    expect(component.connectorsItems[0].data).toEqual(['Connector1', 'Connector2']);
    expect(component.connectorsItems[0].selectedValue).toBe('Connector1');
    expect(component.connectorsItems[1].label).toBe('C2');
    expect(component.connectorsItems[1].data).toEqual(['Connector1', 'Connector2']);
    expect(component.connectorsItems[1].selectedValue).toBe('Connector2');
  });

  it('should not initialize connectors if connectorCount is 0', () => {
    // Arrange
    component.item = item;
    ((component.item.connectorCount = 0), (component.item.connectors = ''));
    component.connectorsItems = [];

    // Act
    component.connectorsInit();

    // Assert
    expect(component.connectorsItems.length).toBe(0);
  });

  it('should call getUpdatedProjectParameters when doneClick is called', () => {
    // Arrange
    const paramList: Parameters = {
      parameters: [
        {
          name: 'name',
          value: 'value',
          type: 'type',
          category: 'category',
          group: 'group',
          groupParameterUnder: 'groupParameterUnder',
          isInstance: 'isInstance',
          isShared: 'isShared',
          lstSizes: [],
          isPushOption: true,
          index: 0,
          isPushedChecked: false,
        },
      ],
    };
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [paramList] });
    jest.spyOn(component, 'validateInput').mockReturnValue(true);
    component.item = item;

    // Act
    component.doneClick();

    // Assert
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should return false and show alert if item name is empty', () => {
    component.item.name = '';
    jest.spyOn(component, 'showAlert');

    const result = component.validateInput();

    expect(result).toBe(false);
    expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.PLEASE_ENTER_CONDUIT_NAME, AlertStatus.Warning);
  });

  it('should return false and show alert if length is visible and item length is less than or equal to 0', () => {
    component.item.name = 'Test';
    component.item.length = '0';
    component.isLengthVisible = true;
    jest.spyOn(component, 'showAlert');

    const result = component.validateInput();

    expect(result).toBe(false);
    expect(component.showAlert).toHaveBeenCalledWith(
      GlobalConstants.LENGTH_SHOULD_BE_GREATER_THAN_ZERO,
      AlertStatus.Warning
    );
  });

  it('should return true if item name is not empty and length is valid', () => {
    component.item.name = 'Test';
    component.item.length = '10';
    component.isLengthVisible = true;

    const result = component.validateInput();

    expect(result).toBe(true);
  });

  it('should return true if length is not visible and item name is not empty', () => {
    component.item.name = 'Test';
    component.isLengthVisible = false;

    const result = component.validateInput();

    expect(result).toBe(true);
  });

  it('should set item using setItemToAdd when response.Data.IsFromAdd is true', () => {
    const mockResponse = { Data: { IsFromAdd: true } };
    const mockItem = { name: 'mockItem' };
    addFamilyInformationFacade.getFamilyInformationResponse.mockReturnValue(mockResponse);
    addFamilyInformationFacade.setItemToAdd.mockReturnValue(mockItem);

    component.ngOnInit();

    expect(addFamilyInformationFacade.setItemToAdd).toHaveBeenCalledWith(mockResponse.Data);
    expect(component.item).toEqual(mockItem);
  });

  it('should set item using getFamilyInformationItem when response.Data.IsFromAdd is false', () => {
    const mockResponse = { Data: { IsFromAdd: false } };
    const mockItem = { name: 'mockItem' };
    addFamilyInformationFacade.getFamilyInformationResponse.mockReturnValue(mockResponse);
    addFamilyInformationFacade.getFamilyInformationItem.mockReturnValue(mockItem);

    component.ngOnInit();

    expect(addFamilyInformationFacade.getFamilyInformationItem).toHaveBeenCalled();
    expect(component.item).toEqual(mockItem);
  });

  it('should call showWindow on the facade when ngOnInit is called', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'getFamilyInformationResponse').mockReturnValue({
      Data: {
        ServiceTypes: [],
        ElectricalType: '',
        IsClearence: false,
        PartType: '',
        FittingType: '',
        Angle: '',
        IsWall: false,
        BendType: '',
        ConnectorCount: 0,
        ServiceTypeColor: '',
        LineWeight: '',
        LinePattern: '',
        Length: '',
      },
      ReturnCode: 1,
      DialogType: 0,
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
  });

  it('should unsubscribe from selectedPathSubscription when ngOnDestroy is called', () => {
    // Arrange
    component.selectedPathSubscription = new Subscription();
    const spy = jest.spyOn(component.selectedPathSubscription, 'unsubscribe');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should unsubscribe from openPdfSubscription when ngOnDestroy is called', () => {
    // Arrange
    component.openPdfSubscription = new Subscription();
    const spy = jest.spyOn(component.openPdfSubscription, 'unsubscribe');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.CONDUIT_NAME_LABEL });

    // Assert
    expect(component.item.name).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value2', label: GlobalConstants.ITEM_TYPE_LABEL });

    // Assert
    expect(component.item.partType).toEqual('value2');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value3', label: GlobalConstants.MANUFACTURER_LABEL });

    // Assert
    expect(component.item.manufacturer).toEqual('value3');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value4', label: GlobalConstants.ID_LABEL });

    // Assert
    expect(component.item.id).toEqual('value4');
  });

  it('should call onAngleValueChanged when onAngleValueChanged is called', () => {
    //Act
    component.onAngleValueChanged({ value: 'value', label: 'value' });

    // Assert
    expect(component.item.totalBendRun).toEqual('value');
  });

  it('should call onConnectorValueChanged when onConnectorCountValueChanged is called', () => {
    // Arrange
    component.item.connectors = 'test x test';

    // Act
    component.onConnectorValueChanged({ value: 'value', label: 'C2' });

    // Assert
    expect(component.item.connectors).toEqual('test x value');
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

  it('should call onFieldFabConduitClicked when onFieldFabConduitClicked is called', () => {
    // Act
    component.onFieldFabConduitClicked({
      title: 'test',
      enabled: true,
      labelForDisabled: 'Off',
      labelForEnabled: 'On',
      hasOptionButton: false,
    } as SysqueSwitchButtonVM);

    // Assert
    expect(component.item.isUpgradeFieldFabBend).toEqual(true);
  });

  it('should cal onWallTypeClicked when onWallTypeClicked is called', () => {
    // Act
    component.onPanelCircuitClicked({
      title: 'test',
      enabled: true,
      labelForDisabled: 'Off',
      labelForEnabled: 'On',
      hasOptionButton: false,
    } as SysqueSwitchButtonVM);

    // Assert
    expect(component.item.panelCircuitChecked).toEqual(true);
  });

  it('should call hideAlert when hideAlert is called', () => {
    // Act
    component.hideAlert();

    // Assert
    expect(component.warningMessage).toBe('');
    expect(component.isAlertVisible).toBe(false);
  });

  it('should update length on onLengthValueChanged', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'convertMmToFeet').mockReturnValue(100);

    // Act
    component.onLengthValueChanged({ value: '100', label: 'Length' });

    // Assert
    expect(component.item.length).toEqual('100');
  });

  it('should call onTypeDescriptionValueChanged when onTypeDescriptionValueChanged is called', () => {
    // Act
    component.onTypeDescriptionValueChanged('value');

    // Assert
    expect(component.item.descriptionType).toEqual('value');
  });

  it('should call onInstanceDescriptionValueChanged when onInstanceValueChanged is called', () => {
    // Act
    component.onInstanceDescriptionValueChanged('value');

    // Assert
    expect(component.item.descriptionInstance).toEqual('value');
  });

  it('should update serviceType on onServiceTypeValueChanges', () => {
    // Act
    component.onServiceTypeValueChanges('ServiceType1');

    // Assert
    expect(component.item.serviceType).toEqual('ServiceType1');
  });

  it('should update sizeRange on onSizeRangeSelectedItems', () => {
    // Arrange
    const sizeRangeItems = [
      { id: 1, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
      { id: 2, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
    ];
    component.dataGrid.sizeRangeItems = sizeRangeItems;

    jest
      .spyOn(addFamilyInformationFacade, 'convertSysqueSizeRangeItemsVMToFieldFab')
      .mockReturnValue({ sizeRange: '1,1', bendRadius: '2,2', leadLength: '3,3', takeUp: '4,4' });

    // Act
    component.onSizeRangeSelectedItems([{ id: 1 }]);
    expect(component.dataGrid.sizeRangeItems).toEqual([
      { id: 1, isChecked: 1, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
      { id: 2, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
    ]);
  });

  it('should call handleDataGridCellChanges when onCellValueChanged is called', () => {
    const handleDataGridCellChangesSpy = jest.spyOn(component, 'handleDataGridCellChanges');

    component.onCellValueChanged();

    expect(handleDataGridCellChangesSpy).toHaveBeenCalled();
  });

  it('should update item properties based on dataGrid sizeRangeItems', () => {
    const mockSizeRangeItems = [];
    const mockFieldFabSizeRange = {
      sizeRange: 'mockSizeRange',
      bendRadius: 'mockBendRadius',
      leadLength: 'mockLeadLength',
      takeUp: 'mockTakeUp',
    };

    component.dataGrid = { sizeRangeItems: mockSizeRangeItems };
    jest
      .spyOn(addFamilyInformationFacade, 'convertSysqueSizeRangeItemsVMToFieldFab')
      .mockReturnValue(mockFieldFabSizeRange);

    component.handleDataGridCellChanges();

    expect(component.item.sizeRange).toBe(mockFieldFabSizeRange.sizeRange);
    expect(component.item.bendRadius).toBe(mockFieldFabSizeRange.bendRadius);
    expect(component.item.leadLength).toBe(mockFieldFabSizeRange.leadLength);
    expect(component.item.takeUp).toBe(mockFieldFabSizeRange.takeUp);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of('OK'));
    const paramList: Parameters = {
      parameters: [
        {
          name: 'name',
          value: 'value',
          type: 'type',
          category: 'category',
          group: 'group',
          groupParameterUnder: 'groupParameterUnder',
          isInstance: 'isInstance',
          isShared: 'isShared',
          lstSizes: [],
          isPushOption: true,
          index: 0,
          isPushedChecked: false,
        },
      ],
    };
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [paramList] });
    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.saveFamilyInformationInXml).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    component.item.name = 'test';
    component.isLengthVisible = true;
    component.item.length = '10';
    component.item.itemType = GlobalConstants.ELECTRICAL_TYPE_ITEMS;
    component.item.sizeRange = '';
    component['selectedSizeRangeData'] = [];
    jest.spyOn(addFamilyInformationFacade, 'getFamilyInformationItem').mockReturnValue(component.item);
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_SELECT_AT_LEAST_ONE_SIZE);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.Success),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).toHaveBeenCalled();
    expect(addFamilyInformationFacade.updateItem).toHaveBeenCalled();
  });

  it('should handle Invalid Families response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.InvalidFamilies),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN);
  });

  it('should handle IdError response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.IdError),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_ID_FIELD);
  });

  it('should handle NameAlreadyExistsInSystem response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.NameAlreadyExistsInSystem),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_ALREADY_EXISTS_IN_ANOTHER_SYSTEM);
  });

  it('should handle NameAlreadyExistsInSystem response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.NameAlreadyExistsInRevit),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_NAME_ALREADY_EXISTS_IN_REVIT);
  });

  it('should handle FamilyAlreadyAddedInSystem response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.FamilyAlreadyAddedInSystem),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM);
  });

  it('should open line graphics dialog when item clicked is "Define Line Graphics"', () => {
    // Arrange
    jest.spyOn(component, 'openLineGraphicsDialog');
    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(['pattern1', 'pattern2']));

    // Act
    component.handleContextMenuItem(GlobalConstants.LineGraphicsMenuItem);

    // Assert
    expect(component.openLineGraphicsDialog).toHaveBeenCalled();
  });

  it('should open create service type dialog when item clicked is "Add Service"', () => {
    // Arrange
    jest.spyOn(component, 'openCreateServiceTypeDialog');

    // Act
    component.handleContextMenuItem(GlobalConstants.AddServiceMenuItem);

    // Assert
    expect(component.openCreateServiceTypeDialog).toHaveBeenCalled();
  });

  it('should open delete service type dialog when item clicked is "Remove Service"', () => {
    // Arrange
    component.deleteServiceTypeDialogConfig = {
      apply: jest.fn(),
      close: jest.fn(),
    };
    jest.spyOn(component, 'openDeleteServiceTypeDialog');

    // Act
    component.handleContextMenuItem(GlobalConstants.RemoveServiceMenuItem);

    // Assert
    expect(component.openDeleteServiceTypeDialog).toHaveBeenCalled();
  });

  //#region Create Service Type

  it('should open create service type dialog', () => {
    // Arrange
    component.createServiceTypeDialogConfig = {
      serviceTypeName: 'ServiceType',
      serviceTypes: ['ServiceType1', 'ServiceType2'],
      apply: jest.fn(),
      close: jest.fn(),
    };
    item.serviceTypes = [
      { Id: '1', ServiceName: 'ServiceType1' },
      { Id: '2', ServiceName: 'ServiceType2' },
    ];

    // Act
    component.openCreateServiceTypeDialog();

    // Assert
    expect(component.isCreateServiceTypeDialogOpen).toBeTruthy();
    expect(component.createServiceTypeDialogConfig).toEqual({
      serviceTypeName: '',
      serviceTypes: ['ServiceType1', 'ServiceType2'],
      apply: expect.any(Function),
      close: expect.any(Function),
    });
  });

  it('should apply create service type changes', () => {
    // Arrange
    const createdServiceType = {
      id: '3',
      serviceType: 'ServiceType',
    };
    component.createServiceTypeDialogConfig = {
      serviceTypeName: 'ServiceType1',
      serviceTypes: ['ServiceType1', 'ServiceType2'],
      apply: jest.fn(),
      close: jest.fn(),
    };
    component.item.serviceTypes = [
      { Id: '1', ServiceName: 'ServiceType1' },
      { Id: '2', ServiceName: 'ServiceType2' },
    ];

    jest.spyOn(addFamilyInformationFacade, 'applyCreateServiceTypeChanges').mockReturnValue(createdServiceType);

    // Act
    component.applyCreateServiceTypeChanges();

    // Assert
    expect(component.item.serviceTypes).toEqual([
      { Id: '1', ServiceName: 'ServiceType1' },
      { Id: '2', ServiceName: 'ServiceType2' },
    ]);
    expect(component.isCreateServiceTypeDialogOpen).toBeFalsy();
  });

  //#endregion

  //#region Delete Service Type
  it('should open delete service type dialog', () => {
    // Arrange
    component.deleteServiceTypeDialogConfig = {
      apply: jest.fn(),
      close: jest.fn(),
    };

    // Act
    component.openDeleteServiceTypeDialog();

    // Assert
    expect(component.isDeleteServiceTypeDialogOpen).toBeTruthy();
    expect(component.deleteServiceTypeDialogConfig).toEqual({
      apply: expect.any(Function),
      close: expect.any(Function),
    });
  });

  it('should apply delete service type changes', () => {
    // Arrange
    const serviceType = {
      id: '3',
      serviceType: 'ServiceType',
    };
    component.deleteServiceTypeDialogConfig = {
      apply: jest.fn(),
      close: jest.fn(),
    };
    component.item.serviceTypes = [
      { Id: '1', ServiceName: 'ServiceType1' },
      { Id: '2', ServiceName: 'ServiceType2' },
    ];

    jest.spyOn(addFamilyInformationFacade, 'applyDeleteServiceTypeChanges').mockReturnValue(true);

    // Act
    component.applyDeleteServiceTypeChanges();

    // Assert
    expect(component.item.serviceTypes).toEqual([
      { Id: '1', ServiceName: 'ServiceType1' },
      { Id: '2', ServiceName: 'ServiceType2' },
    ]);
    expect(component.isDeleteServiceTypeDialogOpen).toBeFalsy();
  });

  //#endregion

  //#region Line Graphics

  it('should open line graphics dialog', () => {
    // Arrange
    const patterns = ['pattern1', 'pattern2'];
    component.item = {
      serviceTypeColor: '#ffffff',
      linePattern: 'pattern1',
      lineWeight: '2',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: 'dummyName',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '1x2,2x3,3x4',
      serviceType: '',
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
      depth: '',
      width: '',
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
      defaultFor: '',
      position: '',
      specId: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: '',
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: '',
      isClearence: false,
      partType: '',
      isWall: false,
      connectorCount: 0,
      length: '',
      serviceTypes: [],
      supportDiscipline: '',
      pushParameters: 'param1,param2,param3',
      parameters: undefined,
      csvName: '',
      centerRadius: '',
      height: '',
      material: '',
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
      isFromAdd: false,
      hangerAsFitting: false,
    };

    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(patterns));

    // Act
    component.openLineGraphicsDialog();

    // Assert
    expect(component.isLineGraphicsDialogOpen).toBeTruthy();
    expect(component.lineGraphicsDialogConfig).toEqual({
      color: '#ffffff',
      patterns: patterns,
      currentPattern: 'pattern1',
      lineWeight: 2,
      apply: expect.any(Function),
      close: expect.any(Function),
    });
  });

  it('should apply line graphics changes', () => {
    // Arrange
    const updatedItem = {
      linePattern: 'pattern1',
      lineWeight: '2',
      serviceTypeColor: '#ffffff',
    } as IFamilyInformationItem;
    component.lineGraphicsDialogConfig = {
      color: '#ffffff',
      patterns: ['pattern1', 'pattern2'],
      currentPattern: 'pattern1',
      lineWeight: 2,
      apply: jest.fn(),
      close: jest.fn(),
    };
    component.item.linePattern = 'pattern2';
    component.item.lineWeight = '3';
    component.item.serviceTypeColor = '#000000';

    jest.spyOn(addFamilyInformationFacade, 'applyChangesForLineGraphics').mockReturnValue(updatedItem);

    // Act
    component.applyChanges();

    // Assert
    expect(component.item.linePattern).toBe('pattern1');
    expect(component.item.lineWeight).toBe('2');
    expect(component.item.serviceTypeColor).toBe('#ffffff');
    expect(component.isLineGraphicsDialogOpen).toBeFalsy();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(null));
    component.validateInput = jest.fn().mockReturnValue(true);

    const paramList: Parameters = {
      parameters: [
        {
          name: 'name',
          value: 'value',
          type: 'type',
          category: 'category',
          group: 'group',
          groupParameterUnder: 'groupParameterUnder',
          isInstance: 'isInstance',
          isShared: 'isShared',
          lstSizes: [],
          isPushOption: true,
          index: 0,
          isPushedChecked: false,
        },
      ],
    };

    const item = {
      pushParameters: 'param1,param2,param3',
      parameters: paramList,
    };

    const mockSpyFamilyItem = jest.spyOn(addFamilyInformationFacade, 'getFamilyInformationItem').mockReturnValue(item);
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [paramList] });
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
    expect(mockSpyFamilyItem).toHaveBeenCalled();
    expect(item.pushParameters).toEqual('param1,param2,param3');
    expect(component.item.parameters).toEqual(paramList);
  });

  it('should open the project data dialog when onProjectDataButtonClicked is called', () => {
    // Arrange
    const onClickedToOpenProjectDataSpy = jest.spyOn(addFamilyInformationFacade, 'onClickedToOpenProjectData');

    // Act
    component.onProjectDataButtonClicked();

    // Assert
    expect(onClickedToOpenProjectDataSpy).toHaveBeenCalled();
  });

  it('should disable project data button', () => {
    // Arrange
    const button: SysqueSwitchButtonVM = {
      title: 'Project Data',
      enabled: false,
      labelForEnabled: 'Enabled',
      labelForDisabled: 'Disabled',
      hasOptionButton: true,
    };

    // Act
    component.onProjectDataSwitchClicked(button);

    // Assert
    expect(component.isProjectDataBtnDisabled).toBe(true);
  });

  //#endregion
});

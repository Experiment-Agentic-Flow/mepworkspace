/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { GlobalConstants } from '../../../constants/global-constants';
import { HandAndMachineBendFamilyInformation } from './hand-and-machine-bend-family-information.component';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxTabPanelModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueDatagridSizeRangeModule } from '../../../../../../../shared/ui/src/lib/components/sysque-datagrid-size-range';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { Parameters } from '../add-family-information-types';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';

describe('HandAndMachineBendFamilyInformationComponent', () => {
  let component: HandAndMachineBendFamilyInformation;
  let fixture: ComponentFixture<HandAndMachineBendFamilyInformation>;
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
    serviceColor: '',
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
    serviceTypeColor: '',
    lineWeight: '',
    linePattern: '',
    length: '',
    serviceTypes: [],
    supportDiscipline: '',
  };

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
    DialogType: 4,
  };

  beforeEach(() => {
    const addFamilyInformationFacadeMock = {
      registerControllers: jest.fn(),
      convertHandAndMachineBendStringToSysqueSizeRangeVM: jest.fn(),
      convertSysqueSizeRangeVMToHandAndMachineBendString: jest.fn(),
      convertFeetToMm: jest.fn(),
      convertMmToFeet: jest.fn(),
      getFamilyInformationItem: jest.fn().mockReturnValue(item),
      getFamilyInformationResponse: jest.fn().mockReturnValue(response),
      getConduitConnectors: jest.fn(),
      saveFamilyInformationInXml: jest.fn(),
      updateItem: jest.fn(),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
      getEditFamilyInformationItem: jest.fn(),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [HandAndMachineBendFamilyInformation],
      imports: [
        CommonModule,
        MockModule(SysquePropertiesListModule),
        MockModule(SysqueDropdownConnectorsModule),
        MockModule(SysqueToggleButtonModule),
        MockModule(SysqueTextBoxDescriptionModule),
        MockModule(SysqueDatagridSizeRangeModule),
        MockModule(DxButtonModule),
        MockModule(DxTabPanelModule),
        MockModule(SysqueAlertModule),
      ],
      providers: [
          { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
          { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HandAndMachineBendFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize item correctly if response.Data.IsFromAdd is true', () => {
    const mockResponse = {
      Data: {
        IsFromAdd: true,
        ServiceTypes: ["test"],
        ItemType: 'mockItemType',
        FittingType: 'mockFittingType',
        Shape: 'mockShape',
        IsHanger: 'false',
        SystemName: 'mockSystemName',
        PathItem: 'mockPathItem',
        Category: 'mockCategory',
        Name: 'mockName',
        IsFromEdit: true,
        IsFromDuplicate: true,
        SpecId: '',
        Image: 'mockImage',
        Manufacturer: 'mockManufacturer',
        SizeRange: 'mockSizeRange',
        BendRadius: 'mockBendRadius',
        LeadLength: 'mockLeadLength',
        LeadOutLength: 'mockLeadOutLength',
        TakeUp: 'mockTakeUp',
        Connector: 'mockConnector',
        Id: 'mockId'
      }
    };
    jest.spyOn(addFamilyInformationFacade, 'getFamilyInformationResponse').mockReturnValue(mockResponse);

    component.ngOnInit();

    expect(component.item).toEqual({
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: undefined,
      imageDescriptionType: ImageDescriptionType.IDS,
      itemPath: decodeURIComponent(mockResponse.Data.PathItem),
      isFromAdd: mockResponse.Data.IsFromAdd,
      parameters: null,
      pushParameters: '',
      descriptionInstance: '',
      descriptionType: '',
      id: mockResponse.Data.Id,
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: mockResponse.Data.Image,
      isDisabled: false,
      tooltipItems: [],
      tooltipVisible: false,
      specId: mockResponse.Data.SpecId,
      name: mockResponse.Data.Name,
      fittingType: mockResponse.Data.FittingType,
      connectors: mockResponse.Data.Connector,
      shape: mockResponse.Data.Shape,
      lengthTooltip: '',
      manufacturer: mockResponse.Data.Manufacturer,
      sizeRange: mockResponse.Data.SizeRange,
      isFromEdit: mockResponse.Data.IsFromEdit,
      isFromDuplicate: mockResponse.Data.IsFromDuplicate,
      systemName: mockResponse.Data.SystemName,
      electricalType: undefined,
      isClearence: undefined,
      partType: undefined,
      isWall: undefined,
      connectorCount: undefined,
      lineWeight: '',
      linePattern: '',
      length: '',
      serviceTypes: ["test"],
      supportDiscipline: '',
      material: '',
      csvName: undefined,
      panelCircuitChecked: undefined,
      totalBendRun: '',
      addedWireLength: '',
      isEquipment: false,
      jBoxType: '',
      pdfLocation: '',
      isUpgradeFieldFabBend: "false",
      takeUp: mockResponse.Data.TakeUp,
      extraField: '',
      familyCategoryName: undefined,
      leadOutLength: mockResponse.Data.LeadOutLength,
      guid: '',
      model: '',
      nominalSize: '',
      userCustomFamilyID: '',
      itemType: mockResponse.Data.ItemType,
      bendRadius: mockResponse.Data.BendRadius,
      leadLength: mockResponse.Data.LeadLength,
      angle: '',
      category: mockResponse.Data.Category,
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: undefined,
      centerRadius: undefined,
      depth: '',
      width: undefined,
      height: undefined,
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      isHanger: mockResponse.Data.IsHanger,
      serviceTypeColor: undefined,
      serviceType: '',
    });
  });

  it('should have the correct initial properties', () => {
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe('');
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
    expect(component.alertType).toBe(AlertType.Warning);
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

  it('should call onConnectorValueChanged when onConnectorCountValueChanged is called', () => {
    // Act
    component.item.connectors = 'test x test';
    component.onConnectorValueChanged({ value: 'value', label: 'C2' });

    // Assert
    expect(component.item.connectors).toEqual('test x value');
  });

  it('should call onAlertCloseButtonClick when onAlertCloseButtonClick is called', () => {
    // Act
    component.onAlertCloseButtonClick();

    // Assert
    expect(addFamilyInformationFacade.windowResize).toHaveBeenCalled();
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

  it('should update sizeRange on onSizeRangeSelectedItems', () => {
    // Arrange
    const sizeRangeItems = [
      { id: 1, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 4 },
      { id: 2, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 4 },
    ];
    component.dataGrid.sizeRangeItems = sizeRangeItems;

    jest
      .spyOn(addFamilyInformationFacade, 'convertSysqueSizeRangeVMToHandAndMachineBendString')
      .mockReturnValue({ sizeRange: '1,1', bendRadius: '2,2', leadLength: '3,3', leadOutLength: '4,4', takeUp: '4,4' });

    // Act
    component.onSizeRangeSelectedItems([{ id: 1 }]);

    // Assert
    expect(component.dataGrid.sizeRangeItems).toEqual([
      { id: 1, isChecked: 1, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 4 },
      { id: 2, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 4 },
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
      leadOutLength: 'mockLeadOutLength',
      takeUp: 'mockTakeUp'
    };

    component.dataGrid = { sizeRangeItems: mockSizeRangeItems };
    jest.spyOn(addFamilyInformationFacade, 'convertSysqueSizeRangeVMToHandAndMachineBendString').mockReturnValue(mockFieldFabSizeRange);

    component.handleDataGridCellChanges();

    expect(component.item.sizeRange).toBe(mockFieldFabSizeRange.sizeRange);
    expect(component.item.bendRadius).toBe(mockFieldFabSizeRange.bendRadius);
    expect(component.item.leadLength).toBe(mockFieldFabSizeRange.leadLength);
    expect(component.item.leadOutLength).toBe(mockFieldFabSizeRange.leadOutLength);
    expect(component.item.takeUp).toBe(mockFieldFabSizeRange.takeUp);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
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
        },
      ],
    };
    const mockSpy = jest.spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters').mockReturnValue({ updatedProjectParameters: [paramList] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of('OK'));

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.saveFamilyInformationInXml).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent('storage', {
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
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.InvalidFamilies),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(null));
     
    const item = {
      pushParameters: 'param1,param2,param3',
    };
  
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
        },
      ],
    };
  
    const mockSpyFamilyItem = jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue(item);
    const mockSpy = jest.spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters').mockReturnValue({ updatedProjectParameters: [paramList] });
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
  
    // Act
    component.doneClick();
  
    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
    expect(mockSpyFamilyItem).toHaveBeenCalled();
    expect(item.pushParameters).toEqual('param1,param2,param3');
    expect(component.item.parameters[0]).toEqual(paramList);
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
  

});

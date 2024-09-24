/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitFamilyInformation } from './conduit-family-information.component';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { IFamilyInformationItem, Parameters } from '../add-family-information-types';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { LineGraphicsModule } from '../line-graphics';
import { SysqueContextMenuModule } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { CreateServiceTypeModule } from '../create-service-type';
import { DeleteServiceTypeModule } from '../delete-service-type';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownServiceTypeModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-service-type';
import { SysqueDropdownConnectorsModule } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueDatagridSizeRangeModule } from '../../../../../../../shared/ui/src/lib/components/sysque-datagrid-size-range';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { SysqueSizeRangeVM } from '../../../../../../../shared/ui/src/lib/models/sysque-size-range-vm';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';

describe('ConduitFamilyInformationComponent', () => {
  let component: ConduitFamilyInformation;
  let fixture: ComponentFixture<ConduitFamilyInformation>;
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
    pushParameters: 'param1,param2,param3'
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
      convertConduitStringToSysqueSizeRangeVM: jest.fn(),
      convertConduitSysqueSizeRangeVMToString: jest.fn(),
      convertFeetToMm: jest.fn(),
      convertMmToFeet: jest.fn(),
      getFamilyInformationItem: jest.fn().mockReturnValue(item),
      getFamilyInformationResponse: jest.fn().mockReturnValue(response),
      getConduitConnectors: jest.fn(),
      saveFamilyInformationInXml: jest.fn(),
      updateItem: jest.fn(),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn(),
      getPatterns: jest.fn(),
      applyChangesForLineGraphics: jest.fn(),
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
      getEditFamilyInformationItem: jest.fn(),
      applyCreateServiceTypeChanges: jest.fn(),
      saveServiceType: jest.fn(),
      applyDeleteServiceTypeChanges: jest.fn(),
      deleteServiceType: jest.fn()
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [ConduitFamilyInformation],
      imports: [
        CommonModule,
        MockModule(SysquePropertiesListModule),
        MockModule(SysqueNumberBoxOptionsLineModule),
        MockModule(SysqueDropdownServiceTypeModule),
        MockModule(SysqueDropdownConnectorsModule),
        MockModule(SysqueToggleButtonModule),
        MockModule(SysqueTextBoxDescriptionModule),
        MockModule(SysqueDatagridSizeRangeModule),
        MockModule(SysqueAlertModule),
        MockModule(DxButtonModule),
        MockModule(LineGraphicsModule),
        MockModule(CreateServiceTypeModule),
        MockModule(DeleteServiceTypeModule),
        MockModule(SysqueContextMenuModule),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
          { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
           { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService }
      ],
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConduitFamilyInformation);
    component = fixture.componentInstance;
    component.dataGrid = new SysqueSizeRangeVM();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct initial properties', () => {
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe('');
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
      serviceTypeColor: '',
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
      serviceType: undefined,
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
    });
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

  it('should call onAngleValueChanged when onAngleValueChanged is called', () => {
    // Act
    component.onAngleValueChanged({ value: 'value', label: 'value' });

    // Assert
    expect(component.item.angle).toEqual('value');
  });

  it('should call onConnectorValueChanged when onConnectorCountValueChanged is called', () => {
    // Act
    component.item.connectors = 'test x test';
    component.onConnectorValueChanged({ value: 'value', label: 'C2' });

    // Assert
    expect(component.item.connectors).toEqual('test x value');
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

  it('should call onAlertCloseButtonClick when onAlertCloseButtonClick is called', () => {
    // Act
    component.onAlertCloseButtonClick();

    // Assert
    expect(addFamilyInformationFacade.windowResize).toHaveBeenCalled();
  });

  it('onHangerSwitchChange should set isHanger to true', () => {
    // Act
    component.onHangerSwitchClicked({
      title: 'title',
      enabled: true,
      labelForEnabled: 'on',
      labelForDisabled: 'off',
      hasOptionButton: false,
    });

    // Assert
    expect(component.isSupportDisciplineVisible).toBe(true);
  });

  it('onHangerSwitchChange should set isHanger to false', () => {
    // Act
    component.onHangerSwitchClicked({
      title: 'title',
      enabled: false,
      labelForEnabled: 'on',
      labelForDisabled: 'off',
      hasOptionButton: false,
    });

    // Assert
    expect(component.areConnectorsVisible).toBe(false);
  });

  it('should update length on onLengthValueChanged', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'convertMmToFeet').mockReturnValue(100);

    // Act
    component.onLengthValueChanged({ value: '100', label: 'Length' });

    // Assert
    expect(component.item.length).toEqual('100');
  });

  it('should call onSupportDisciplineValueChanged when onSupportDisciplineValueChanged is called', () => {
    // Act
    component.onSupportDisciplineValueChanged('value');

    // Assert
    expect(component.item.supportDiscipline).toEqual('value');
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
      { id: 1, isChecked: 0 },
      { id: 2, isChecked: 0 },
    ];
    component.dataGrid.sizeRangeItems = sizeRangeItems;

    // Act
    component.onSizeRangeSelectedItems([{ id: 1 }]);

    // Assert
    expect(component.dataGrid.sizeRangeItems).toEqual([
      { id: 1, isChecked: 1 },
      { id: 2, isChecked: 0 },
    ]);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    component.item.name = '';

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_CONDUIT_NAME);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    component.item.name = 'test';
    component.isLengthVisible = true;
    component.item.length = '0';

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.LENGTH_SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    component.validateInput = jest.fn().mockReturnValue(true);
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

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent(GlobalConstants.STORAGE, {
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
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.IdError),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_ID_FIELD);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.NameAlreadyExistsInSystem),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_ALREADY_EXISTS_IN_ANOTHER_SYSTEM);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.NameAlreadyExistsInRevit),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_NAME_ALREADY_EXISTS_IN_REVIT);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent(GlobalConstants.STORAGE, {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.FamilyAlreadyAddedInSystem),
    });

    // Act
    component.handleStorageEvent(event);

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(null));
    component.validateInput = jest.fn().mockReturnValue(true);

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
    const mockSpy = jest.spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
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
      enabled: true,
      labelForEnabled: 'Enabled',
      labelForDisabled: 'Disabled',
      hasOptionButton: true,
    };

    // Act
    component.onProjectDataSwitchClicked(button);

    // Assert
    expect(component.isProjectDataBtnDisabled).toBe(false);
  });

  it('should open line graphics dialog', () => {
    // Arrange
    component.item.serviceTypeColor = "255,255,255"
    component.item.lineWeight = "10"
    component.item.linePattern = "Solid"
    component.lineGraphicsDialogConfig = {
      lineWeight: 10,
      currentPattern: 'Solid',
      color: '255,255,255',
      patterns: [],
      apply: jest.fn(),
      close: jest.fn()
    };
    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(['Solid', 'Dashed', 'Dotted']));

    // Act
    component.openLineGraphicsDialog();

    // Assert
    expect(component.isLineGraphicsDialogOpen).toBe(true);
    expect(component.lineGraphicsDialogConfig).toEqual({
      color: '255,255,255',
      patterns: ['Solid', 'Dashed', 'Dotted'],
      currentPattern: 'Solid',
      lineWeight: 10,
      apply: expect.any(Function),
      close: expect.any(Function)
    });
  });

  it('should apply changes and close dialog', () => {
    // Arrange
    const updatedItem = {
      linePattern: 'pattern1',
      lineWeight: '2',
      serviceTypeColor: '#ffffff',
    } as IFamilyInformationItem;

    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(['Solid', 'Dashed', 'Dotted']));
    jest.spyOn(addFamilyInformationFacade, 'applyChangesForLineGraphics').mockReturnValue(updatedItem);

    // Act
    component.openLineGraphicsDialog();
    component.applyChanges();

    // Assert
    expect(component.isLineGraphicsDialogOpen).toBe(false);
  });

  it('should close line graphics dialog', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(['pattern1', 'pattern2']));

    // Act
    component.openLineGraphicsDialog();
    component.closeLineGraphicsDialog();

    // Assert
    expect(component.isLineGraphicsDialogOpen).toBe(false);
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
      close: jest.fn()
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
      close: jest.fn()
    };
    item.serviceTypes = [{ Id: '1', ServiceName: 'ServiceType1' }, { Id: '2', ServiceName: 'ServiceType2' }];
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });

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
      close: jest.fn()
    };
    component.item.serviceTypes = [{ Id: '1', ServiceName: 'ServiceType1' }, { Id: '2', ServiceName: 'ServiceType2' }];

    jest.spyOn(addFamilyInformationFacade, 'applyCreateServiceTypeChanges').mockReturnValue(createdServiceType);

    // Act
    component.applyCreateServiceTypeChanges();

    // Assert
    expect(component.item.serviceTypes).toEqual([{ Id: '1', ServiceName: 'ServiceType1' }, { Id: '2', ServiceName: 'ServiceType2' }]);
    expect(component.isCreateServiceTypeDialogOpen).toBeFalsy();
  });

  //#endregion

  //#region Delete Service Type
  it('should open delete service type dialog', () => {
    // Arrange
    component.deleteServiceTypeDialogConfig = {
      apply: jest.fn(),
      close: jest.fn()
    };
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });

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
      close: jest.fn()
    };
    component.item.serviceTypes = [{ Id: '1', ServiceName: 'ServiceType1' }, { Id: '2', ServiceName: 'ServiceType2' }];

    jest.spyOn(addFamilyInformationFacade, 'applyDeleteServiceTypeChanges').mockReturnValue(true);

    // Act
    component.applyDeleteServiceTypeChanges();

    // Assert
    expect(component.item.serviceTypes).toEqual([{ Id: '1', ServiceName: 'ServiceType1' }, { Id: '2', ServiceName: 'ServiceType2' }]);
    expect(component.isDeleteServiceTypeDialogOpen).toBeFalsy();
  });

  //#endregion

  //#region Line Graphics

  it('should open line graphics dialog', () => {
    // Arrange
    const patterns = ['pattern1', 'pattern2'];
    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(patterns));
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
      pushParameters: '',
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
      isUpgradeFieldFabBend: '',
      takeUp: '',
      extraField: '',
      familyCategoryName: '',
      leadOutLength: '',
      guid: '',
      model: '',
      nominalSize: '',
      userCustomFamilyID: '',
      isFromAdd: false
    };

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
      close: expect.any(Function)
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
      close: jest.fn()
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

  //#endregion
});

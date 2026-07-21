/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { GlobalConstants } from '../../../constants/global-constants';
import { HandAndMachineBendFamilyInformation } from './hand-and-machine-bend-family-information.component';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DxButtonComponent, DxTabPanelComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysquePropertiesListComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueDropdownConnectorsComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueDatagridSizeRangeComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-datagrid-size-range';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { IFamilyInformationItem, Parameters } from '../add-family-information-types';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';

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
    isFromAdd: false,
    parameters: [],
    pushParameters: '',
    material: '',
    takeUp: '',
    leadOutLength: '',
  } as unknown as IFamilyInformationItem;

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
      setItemToAdd: jest.fn(),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [
        HandAndMachineBendFamilyInformation,
        MockComponent(SysquePropertiesListComponent),
        MockComponent(SysqueDropdownConnectorsComponent),
        MockComponent(SysqueToggleButtonComponent),
        MockComponent(SysqueTextBoxDescriptionComponent),
        MockComponent(SysqueDatagridSizeRangeComponent),
        MockComponent(DxButtonComponent),
        MockComponent(DxTabPanelComponent),
        MockComponent(AlertComponent),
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
    fixture = TestBed.createComponent(HandAndMachineBendFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.spyOn(component as any, 'setFamilyInformationData').mockImplementation(() => {});
    jest.spyOn(component as any, 'handleMessages').mockImplementation(() => {});
    jest.spyOn(component as any, 'initData').mockImplementation(() => {});
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should have the correct initial properties', () => {
    expect(component.alertStatus).toBe(AlertStatus.Warning);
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
    expect(component.alertStatus).toBe(AlertStatus.Warning);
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

  it('should call hideAlert when hideAlert is called', () => {
    // Act
    component.hideAlert();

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
      takeUp: 'mockTakeUp',
    };

    component.dataGrid = { sizeRangeItems: mockSizeRangeItems };
    jest
      .spyOn(addFamilyInformationFacade, 'convertSysqueSizeRangeVMToHandAndMachineBendString')
      .mockReturnValue(mockFieldFabSizeRange);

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
          isPushedChecked: false,
        },
      ],
    };
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [paramList] });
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
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(null));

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
});

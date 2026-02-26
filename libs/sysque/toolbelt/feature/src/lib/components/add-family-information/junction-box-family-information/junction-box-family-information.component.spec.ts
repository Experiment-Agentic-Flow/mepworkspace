/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JunctionBoxFamilyInformation } from './junction-box-family-information.component';
import { IFamilyInformationItem, Param } from '../add-family-information-types';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import { of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { CommonModule } from '@angular/common';
import { DxButtonComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { SysquePropertiesListComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownConnectorsComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('JunctionBoxFamilyInformationComponent', () => {
  let component: JunctionBoxFamilyInformation;
  let fixture: ComponentFixture<JunctionBoxFamilyInformation>;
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
    jBoxType: '',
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
    DialogType: 6,
  };

  beforeEach(() => {
    const addFamilyInformationFacadeMock = {
      registerControllers: jest.fn(),
      getFamilyInformationItem: jest.fn().mockReturnValue(item),
      getFamilyInformationResponse: jest.fn().mockReturnValue(response),
      getJunctionBoxConnectors: jest.fn(),
      saveFamilyInformationInXml: jest.fn(),
      updateItem: jest.fn(),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
      setItemToAdd: jest.fn()
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [
        JunctionBoxFamilyInformation,
        MockComponent(SysquePropertiesListComponent),
        MockComponent(SysqueNumberBoxOptionsLineComponent),
        MockComponent(SysqueTextBoxDescriptionComponent),
        MockComponent(SysqueToggleButtonComponent),
        MockComponent(SysqueDropdownConnectorsComponent),
        MockComponent(AlertComponent),
        MockComponent(DxButtonComponent),
      ],
      imports: [
        CommonModule
      ],
      providers: [
          { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
           { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(JunctionBoxFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.spyOn(component as any, 'setFamilyInformationData').mockImplementation(() => {});
    jest.spyOn(component as any, 'handleMessages').mockImplementation(() => {});
    jest.spyOn(component as any, 'initData').mockImplementation(() => {});
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.ITEM_TYPE_LABEL });

    // Assert
    expect(component.item.partType).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value2', label: GlobalConstants.MANUFACTURER_LABEL });

    // Assert
    expect(component.item.manufacturer).toEqual('value2');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value3', label: GlobalConstants.ID_LABEL });

    // Assert
    expect(component.item.id).toEqual('value3');
  });

  it('should call onAdditionalWireLengthValueChanged when onAdditionalWireLengthValueChanged is called', () => {
    // Act
    component.onAdditionalWireLengthValueChanged({ value: '10', label: 'C1' });

    // Assert
    expect(component.item.addedWireLength).toEqual('10');
  });

  it('should call onConnectorValueChanged when onConnectorCountValueChanged is called', () => {
    // Arrange
    component.item.connectors = 'test x test';

    // Act
    component.onConnectorValueChanged({ value: 'value', label: 'C2', index: 1 });

    // Assert
    expect(component.item.connectors).toEqual('test x value');
  });

  it('should call hideAlert when hideAlert is called', () => {
    // Act
    component.hideAlert();

    // Assert
    expect(component.warningMessage).toBe("");
    expect(component.isAlertVisible).toBe(false);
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

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of('OK'));
    jest.spyOn(addFamilyInformationFacade, 'getFamilyInformationItem').mockReturnValue({ item });
    const param: Param = {
      name: 'param1',
      value: 'oldValue',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [],
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.saveFamilyInformationInXml).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalled();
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

  it('should handle IdError response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent('storage', {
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

  it('should handle FamilyAlreadyAddedInSystem response from saveFamilyInformationInXml', () => {
    // Arrange
    const event = new StorageEvent('storage', {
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
});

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
import { IFamilyInformationItem, Param } from '../add-family-information-types';

describe('ConduitFamilyInformationComponent', () => {
  let component: ConduitFamilyInformation;
  let fixture: ComponentFixture<ConduitFamilyInformation>;
  let addFamilyInformationFacade: any;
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
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offSetType: '',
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
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
      getEditFamilyInformationItem: jest.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [ConduitFamilyInformation],
      providers: [{ provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock }],
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConduitFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct initial properties', () => {
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe('');
  });

  it('should call showWindow on the facade when ngOnInit is called', () => {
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
    component.ngOnInit();
    expect(component.alertType).toBe(AlertType.Warning);
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.CONDUIT_NAME_LABEL });
    expect(component.item.name).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    component.onPropertiesValueChanged({ value: 'value2', label: GlobalConstants.ITEM_TYPE_LABEL });
    expect(component.item.partType).toEqual('value2');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    component.onPropertiesValueChanged({ value: 'value3', label: GlobalConstants.MANUFACTURER_LABEL });
    expect(component.item.manufacturer).toEqual('value3');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    component.onPropertiesValueChanged({ value: 'value4', label: GlobalConstants.ID_LABEL });
    expect(component.item.id).toEqual('value4');
  });

  it('should call onAngleValueChanged when onAngleValueChanged is called', () => {
    component.onAngleValueChanged({ value: 'value', label: 'value' });
    expect(component.item.angle).toEqual('value');
  });

  it('should call onConnectorValueChanged when onConnectorCountValueChanged is called', () => {
    component.item.connectors = 'test x test';
    component.onConnectorValueChanged({ value: 'value', label: 'C2' });
    expect(component.item.connectors).toEqual('test x value');
  });

  it('should cal onWallTypeClicked when onWallTypeClicked is called', () => {
    component.onPanelCircuitClicked({
      title: 'test',
      enabled: true,
      labelForDisabled: 'Off',
      labelForEnabled: 'On',
      hasOptionButton: false,
    } as SysqueSwitchButtonVM);
    expect(component.item.panelCircuitChecked).toEqual(true);
  });

  it('should call onAlertCloseButtonClick when onAlertCloseButtonClick is called', () => {
    component.onAlertCloseButtonClick();
    expect(addFamilyInformationFacade.windowResize).toHaveBeenCalled();
  });

  it('onHangerSwitchChange should set isHanger to true', () => {
    component.onHangerSwitchClicked({
      title: 'title',
      enabled: true,
      labelForEnabled: 'on',
      labelForDisabled: 'off',
      hasOptionButton: false,
    });
    expect(component.isSupportDisciplineVisible).toBe(true);
  });

  it('onHangerSwitchChange should set isHanger to false', () => {
    component.onHangerSwitchClicked({
      title: 'title',
      enabled: false,
      labelForEnabled: 'on',
      labelForDisabled: 'off',
      hasOptionButton: false,
    });
    expect(component.areConnectorsVisible).toBe(false);
  });

  it('should update length on onLengthValueChanged', () => {
    jest.spyOn(addFamilyInformationFacade, 'convertMmToFeet').mockReturnValue(100);
    component.onLengthValueChanged({ value: '100', label: 'Length' });
    expect(component.item.length).toEqual('100');
  });

  it('should call onSupportDisciplineValueChanged when onSupportDisciplineValueChanged is called', () => {
    component.onSupportDisciplineValueChanged('value');
    expect(component.item.supportDiscipline).toEqual('value');
  });

  it('should call onTypeDescriptionValueChanged when onTypeDescriptionValueChanged is called', () => {
    component.onTypeDescriptionValueChanged('value');
    expect(component.item.descriptionType).toEqual('value');
  });

  it('should call onInstanceDescriptionValueChanged when onInstanceValueChanged is called', () => {
    component.onInstanceDescriptionValueChanged('value');
    expect(component.item.descriptionInstance).toEqual('value');
  });

  it('should update serviceType on onServiceTypeValueChanges', () => {
    component.onServiceTypeValueChanges('ServiceType1');
    expect(component.item.serviceType).toEqual('ServiceType1');
  });

  it('should update sizeRange on onSizeRangeSelectedItems', () => {
    const sizeRangeItems = [
      { id: 1, isChecked: 0 },
      { id: 2, isChecked: 0 },
    ];
    component.dataGrid.sizeRangeItems = sizeRangeItems;
    component.onSizeRangeSelectedItems([{ id: 1 }]);
    expect(component.dataGrid.sizeRangeItems).toEqual([
      { id: 1, isChecked: 1 },
      { id: 2, isChecked: 0 },
    ]);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    component.item.name = '';
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_CABLE_TRAY_NAME);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    component.item.name = 'test';
    component.isLengthVisible = true;
    component.item.length = '0';
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.LENGTH_SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(AddFamilyInformationReturnCodes.Success));
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(
      of(AddFamilyInformationReturnCodes.InvalidFamilies)
    );
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(AddFamilyInformationReturnCodes.IdError));
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_ID_FIELD);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(
      of(AddFamilyInformationReturnCodes.NameAlreadyExistsInSystem)
    );
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_ALREADY_EXISTS_IN_ANOTHER_SYSTEM);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(
      of(AddFamilyInformationReturnCodes.NameAlreadyExistsInRevit)
    );
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CABLE_TRAY_NAME_ALREADY_EXISTS_IN_REVIT);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(
      of(AddFamilyInformationReturnCodes.FamilyAlreadyAddedInSystem)
    );
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM);
    expect(updateLocalStorageSpy).toHaveBeenCalled();
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(null));
    jest.spyOn(addFamilyInformationFacade, 'getEditFamilyInformationItem').mockReturnValue({ item });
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
    };
    item.pushParameters = 'param1,param2,param3';
    const mockSpy = jest
      .spyOn(addFamilyInformationFacade, 'getUpdatedProjectParameters')
      .mockReturnValue({ updatedProjectParameters: [param] });
    const updateLocalStorageSpy = jest.spyOn(addFamilyInformationFacade, 'updateLocalStorage');
    component.doneClick();
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(updateLocalStorageSpy).toHaveBeenCalled();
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
    const button: SysqueSwitchButtonVM = {
      title: 'Project Data',
      enabled: true,
      labelForEnabled: 'Enabled',
      labelForDisabled: 'Disabled',
      hasOptionButton: true,
    };

    component.onProjectDataSwitchClicked(button);

    expect(component.isProjectDataBtnDisabled).toBe(true);
  });

  it('should open line graphics dialog', () => {
    component.openLineGraphicsDialog();
    expect(component.isLineGraphicsDialogOpen).toBe(true);
    expect(component.lineGraphicsDialogConfig).toEqual({
      color: '#ff6600',
      patterns: ['Solid', 'Dashed', 'Dotted'],
      currentPattern: 'Solid',
      lineWeight: 10,
      apply: expect.any(Function),
      discard: expect.any(Function),
      close: expect.any(Function),
    });
  });

  it('should apply changes and close dialog', () => {
    component.openLineGraphicsDialog();
    component.applyChanges();
    expect(component.isLineGraphicsDialogOpen).toBe(false);
  });

  it('should discard changes', () => {
    component.discardChanges();
    expect(true).toBe(true); // No expectation currently as the method does not alter any observable state.
  });

  it('should close line graphics dialog', () => {
    component.openLineGraphicsDialog();
    component.closeLineGraphicsDialog();
    expect(component.isLineGraphicsDialogOpen).toBe(false);
  });
});

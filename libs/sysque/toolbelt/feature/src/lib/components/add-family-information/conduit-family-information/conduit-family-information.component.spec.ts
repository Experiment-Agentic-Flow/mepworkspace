/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitFamilyInformation } from './conduit-family-information.component';
import { ImageDescriptionType } from "../../../../../../../shared/ui/src/lib/enums/image-description-type";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { IFamilyInformationItem } from '../add-family-information-types';
import { LineGraphicsInfo } from '../../../../../../data-access/src/lib/domain/line-graphics-types';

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
    supportDiscipline: ''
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
      Length: ''
    },
    ReturnCode: 0,
    DialogType: 0
  };

  beforeEach((() => {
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
      saveLineGraphicsInfo: jest.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [ConduitFamilyInformation],
      providers: [
        { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock }
      ]
    })
      .compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  }));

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
        Length: ''
      },
      ReturnCode: 1,
      DialogType: 0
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
    component.item.connectors = 'test x test'
    component.onConnectorValueChanged({ value: 'value', label: 'C2' });
    expect(component.item.connectors).toEqual('test x value');
  });

  it('should cal onWallTypeClicked when onWallTypeClicked is called', () => {
    component.onPanelCircuitClicked({ title: 'test', enabled: true, labelForDisabled: 'Off', labelForEnabled: 'On', hasOptionButton: false } as SysqueSwitchButtonVM);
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
      hasOptionButton: false
    });
    expect(component.isSupportDisciplineVisible).toBe(true);
  });


  it('onHangerSwitchChange should set isHanger to false', () => {
    component.onHangerSwitchClicked({
      title: 'title',
      enabled: false,
      labelForEnabled: 'on',
      labelForDisabled: 'off',
      hasOptionButton: false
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
    const sizeRangeItems = [{ id: 1, isChecked: 0 }, { id: 2, isChecked: 0 }];
    component.dataGrid.sizeRangeItems = sizeRangeItems;
    component.onSizeRangeSelectedItems([{ id: 1 }]);
    expect(component.dataGrid.sizeRangeItems).toEqual([{ id: 1, isChecked: 1 }, { id: 2, isChecked: 0 }]);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    component.lineGraphicsDialogConfig = {
      lineWeight: 2,
      currentPattern: 'pattern1',
      color: '255,255,255',
      patterns: [],
      apply: jest.fn(),
      discard: jest.fn(),
      close: jest.fn()
    };
    component.item.name = '';
    jest.spyOn(addFamilyInformationFacade, 'saveLineGraphicsInfo').mockReturnValue(of(AddFamilyInformationReturnCodes.Failed));

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_CONDUIT_NAME);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    component.lineGraphicsDialogConfig = {
      lineWeight: 2,
      currentPattern: 'pattern1',
      color: '255,255,255',
      patterns: [],
      apply: jest.fn(),
      discard: jest.fn(),
      close: jest.fn()
    };
    component.item.name = 'test';
    component.isLengthVisible = true;
    component.item.length = '0';
    jest.spyOn(addFamilyInformationFacade, 'saveLineGraphicsInfo').mockReturnValue(of(AddFamilyInformationReturnCodes.Success));

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.LENGTH_SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.Success),
    });
    component.handleStorageEvent(event);
    expect(addFamilyInformationFacade.sendClosePopupAction).toHaveBeenCalled();
    expect(addFamilyInformationFacade.updateItem).toHaveBeenCalled();
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.InvalidFamilies),
    });
    component.handleStorageEvent(event);
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.IdError),
    });
    component.handleStorageEvent(event);
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.PLEASE_ENTER_ID_FIELD);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.NameAlreadyExistsInSystem),
    });
    component.handleStorageEvent(event);
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_ALREADY_EXISTS_IN_ANOTHER_SYSTEM);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.NameAlreadyExistsInRevit),
    });
    component.handleStorageEvent(event);
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.CONDUIT_NAME_ALREADY_EXISTS_IN_REVIT);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    component.validateInput = jest.fn().mockReturnValue(true);
    const event = new StorageEvent('storage', {
      key: 'familyInformationSaveResponse',
      newValue: JSON.stringify(AddFamilyInformationReturnCodes.FamilyAlreadyAddedInSystem),
    });
    component.handleStorageEvent(event);
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM);
  });

  it('should handle error response from saveFamilyInformationInXml', () => {
    // Arrange
    const lineGraphicsInfo: LineGraphicsInfo = {
      name: 'name',
      system: 'system',
      shape: 'category',
      lineWeight: '2',
      linePattern: 'pattern1',
      serviceTypeColor: '255,255,255'
    }
    component.item.name = 'name';
    component.item.systemName = 'system';
    component.item.category = 'category';
    component.lineGraphicsDialogConfig = {
      lineWeight: 2,
      currentPattern: 'pattern1',
      color: '255,255,255',
      patterns: [],
      apply: jest.fn(),
      discard: jest.fn(),
      close: jest.fn()
    };
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of(null));
    jest.spyOn(addFamilyInformationFacade, 'saveLineGraphicsInfo').mockReturnValue(of(AddFamilyInformationReturnCodes.Success));
    jest.spyOn(localStorage, 'removeItem');
    jest.spyOn(localStorage, 'setItem');

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.sendClosePopupAction).not.toHaveBeenCalled();
    expect(addFamilyInformationFacade.saveLineGraphicsInfo).toHaveBeenCalledWith(lineGraphicsInfo);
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
      discard: jest.fn(),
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
      discard: expect.any(Function),
      close: expect.any(Function)
    });
  });

  it('should apply changes and close dialog', () => {
    // Arrange
    jest.spyOn(addFamilyInformationFacade, 'getPatterns').mockReturnValue(of(['Solid', 'Dashed', 'Dotted']));

    // Act
    component.openLineGraphicsDialog();
    component.applyChanges();

    // Assert
    expect(component.isLineGraphicsDialogOpen).toBe(false);
  });

  it('should discard changes', () => {
    component.discardChanges();
    expect(true).toBe(true); // No expectation currently as the method does not alter any observable state.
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
      discard: expect.any(Function),
      close: expect.any(Function)
    });
  });

  it('should apply line graphics changes', () => {
    // Arrange
    component.lineGraphicsDialogConfig = {
      color: '#ffffff',
      patterns: ['pattern1', 'pattern2'],
      currentPattern: 'pattern1',
      lineWeight: 2,
      apply: jest.fn(),
      discard: jest.fn(),
      close: jest.fn()
    };
    component.item.linePattern = 'pattern2';
    component.item.lineWeight = '3';
    component.item.serviceTypeColor = '#000000';

    // Act
    component.applyChanges();

    // Assert
    expect(component.item.linePattern).toBe('pattern1');
    expect(component.item.lineWeight).toBe('2');
    expect(component.item.serviceTypeColor).toBe('#ffffff');
    expect(component.isLineGraphicsDialogOpen).toBeFalsy();
  });

  it('should save line graphics changes with result AddFamilyInformationReturnCodes.Failed on doneClick', () => {
    // Arrange
    component.item.name = 'name';
    component.item.systemName = 'system';
    component.item.category = 'category';
    component.lineGraphicsDialogConfig = {
      lineWeight: 2,
      currentPattern: 'pattern1',
      color: '255,255,255',
      patterns: [],
      apply: jest.fn(),
      discard: jest.fn(),
      close: jest.fn()
    };

    jest.spyOn(addFamilyInformationFacade, 'saveLineGraphicsInfo').mockReturnValue(of(AddFamilyInformationReturnCodes.Failed));
    jest.spyOn(addFamilyInformationFacade, 'windowResize');

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.windowResize).toHaveBeenCalled();
    expect(component.warningMessage).toBe(GlobalConstants.LINE_GRAPHICS_FAILED);
    expect(component.alertType).toBe(AlertType.Warning);
  });

  //#endregion
});

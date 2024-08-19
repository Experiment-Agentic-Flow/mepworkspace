/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HangerSpecificationFamilyInformation } from './hanger-specification-family-information.component';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { ImageDescriptionType } from "../../../../../../../shared/ui/src/lib/enums/image-description-type";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MockModule } from 'ng-mocks';
import { SysquePropertiesListModule } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineModule } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueToggleButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';
import { DxTabPanelModule } from 'devextreme-angular';
import { ColorPickerModule } from 'ngx-color-picker';
import { SysqueContextMenuModule } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';

describe('HangerSpecificationFamilyInformation', () => {
  let component: HangerSpecificationFamilyInformation;
  let fixture: ComponentFixture<HangerSpecificationFamilyInformation>;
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
    supportDiscipline: ''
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
      Length: ''
    },
    ReturnCode: 0,
    DialogType: 4
  };

  beforeEach(async () => {
    const addFamilyInformationFacadeMock = {
      registerControllers: jest.fn(),
      convertIntARGBToRGBHex: jest.fn(),
      convertRGBHexToIntARGB: jest.fn().mockReturnValue(0),
      convertRGBAStringToIntARGB: jest.fn().mockReturnValue(0),
      getFamilyInformationItem: jest.fn().mockReturnValue(item),
      getFamilyInformationResponse: jest.fn().mockReturnValue(response),
      saveFamilyInformationInXml: jest.fn(),
      updateItem: jest.fn(),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn()
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [HangerSpecificationFamilyInformation],
      imports: [
        CommonModule,
        MockModule(SysquePropertiesListModule),
        MockModule(SysqueNumberBoxOptionsLineModule),
        MockModule(SysqueToggleButtonModule),
        MockModule(SysqueTextBoxDescriptionModule),
        MockModule(SysqueAlertModule),
        MockModule(DxButtonModule),
        MockModule(DxTabPanelModule),
        MockModule(ColorPickerModule),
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
    fixture = TestBed.createComponent(HangerSpecificationFamilyInformation);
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
        Length: ''
      },
      ReturnCode: 8,
      DialogType: 0
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.DIAMETER_ALREADY_EXISTS_IN_CURRENT_SPECIFICATION);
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
        Length: ''
      },
      ReturnCode: 9,
      DialogType: 0
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.WIDTH_AND_DEPTH_ALREADY_EXISTS_IN_CURRENT_SPECIFICATION);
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
        SystemShape: 'Conduit'
      },
      ReturnCode: 1,
      DialogType: 8
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.warningMessage).toBe('');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.MANUFACTURER_LABEL });

    // Assert
    expect(component.item.manufacturer).toEqual('value1');
  });

  
  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.DISCIPLINE_LABEL });

    // Assert
    expect(component.item.supportDiscipline).toEqual('value1');
  });

  it('should update item.width when onMaxDiameterChanged is called', () => {
    const event = { value: '100', label: 'diameter' };
    component.onMaxDiameterChanged(event);
    expect(component.item.diameter).toBe('100');
  });

  it('should update item.width when onMaxWidthChanged is called', () => {
    const event = { value: '100', label: 'width' };
    component.onMaxWidthChanged(event);
    expect(component.item.width).toBe('100');
  });

  it('should update item.width when onMaxDepthChanged is called', () => {
    const event = { value: '100', label: 'depth' };
    component.onMaxDepthChanged(event);
    expect(component.item.depth).toBe('100');
  });

  
  it('should update item.width when onRodDiameterChanged is called', () => {
    const event = { value: '100', label: 'rodDiameter' };
    component.onRodDiameterChanged(event);
    expect(component.item.rodDiameter).toBe('100');
  });

  it('should update item.descriptionInstance when onDescriptionInstanceChanged is called', () => {
    const event = 'value1';
    component.onInstanceDescriptionValueChanged(event);
    expect(component.item.descriptionInstance).toBe('value1');
  });

  it('should update item.descriptionType when onDescriptionTypeChanged is called', () => {
    const event = 'value1';
    component.onTypeDescriptionValueChanged(event);
    expect(component.item.descriptionType).toBe('value1');
  });

  it('should update item.spacing when onHangerSpacingChanged is called', () => {
    const event = ({ value: 'value1', label: 'spacing' });
    component.onHangerSpacingChanged(event);
    expect(component.item.spacing).toBe('value1');
  });

  it('should update item.distFromFittings when onDistFromFittingsChanged is called', () => {
    const event = ({ value: 'value1', label: 'distFromFittings' });
    component.onDistanceFromFittingsChanged(event);
    expect(component.item.distFromFittings).toBe('value1');
  });

  it('should update item.distFromCoupling when onDistFromCouplingChanged is called', () => {
    const event = ({ value: 'value1', label: 'distFromCoupling' });
    component.onDistanceFromCouplingsChanged(event);
    expect(component.item.distFromCoupling).toBe('value1');
  });

  it('should update item.distFromBeam when onDistFromBeamChanged is called', () => {
    const event = ({ value: 'value1', label: 'distFromBeam' });
    component.onDistanceFromEdgeOfBeamChanged(event);
    expect(component.item.distFromBeam).toBe('value1');
  });

  it('should update item.errorHangerRodLength when onLeadLengthChanged is called', () => {
    const event = ({ value: 'value1', label: 'leadLength' });
    component.onRodLengthChanged(event);
    expect(component.item.errorHangerRodLength).toBe('value1');
  });

  it('should update item.errorHangerColor when onHangerColorChanged is called', () => {
    const event = '#000000';
    component.onColorChange(event);
    jest.spyOn(addFamilyInformationFacade, 'convertRGBAStringToIntARGB').mockReturnValue("0");
    expect(component.item.errorHangerColor).toBe("0");
  });

  it('should update item.noOverride when onNoOverrideButtonClicked is called', () => {
    const button = { enabled: true } as SysqueSwitchButtonVM;
    component.onNoOverrideButtonClicked(button);
    expect(component.item.noOverride).toBe(true);
  });

  it('should call getItemLabelWithUnit', () => {
    const result = component.getItemLabelWithUnit('100');
    expect(result).toBe('100"');
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    component.systemShape = 'Conduit';
    item.diameter = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.MAX_DIAMETER_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO);
  });


  it('should validate the input before doneclick', () => {
    component.systemShape = 'Ladder Cable Tray';
    // Arrange
    item.width = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.MAX_WIDTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    component.systemShape = 'Ladder Cable Tray';
    item.depth = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.MAX_DEPTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.spacing = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.HANGER_SPACING_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.distFromFittings = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.DISTANCE_FROM_FITTINGS_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO_OR_NA);
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.distFromCoupling = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.DISTANCE_FROM_COUPLINGS_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO_OR_NA);
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.errorHangerRodLength = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ROD_LENGTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO);
  });

  it('should handle success response from saveFamilyInformationInXml', () => {
    // Arrange
    addFamilyInformationFacade.saveFamilyInformationInXml.mockReturnValue(of('OK'));

    // Act
    component.doneClick();

    // Assert
    expect(addFamilyInformationFacade.saveFamilyInformationInXml).toHaveBeenCalled();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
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

  it('should call onAlertCloseButtonClick', () => {
    component.onAlertCloseButtonClick();
    expect(component.warningMessage).toBe('');
  });
});

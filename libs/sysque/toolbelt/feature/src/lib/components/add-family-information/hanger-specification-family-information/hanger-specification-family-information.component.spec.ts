/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HangerSpecificationFamilyInformation } from './hanger-specification-family-information.component';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { of } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { MockComponent } from 'ng-mocks';
import { SysquePropertiesListComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueToggleButtonComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { DxButtonComponent, DxTabPanelComponent } from 'devextreme-angular';
import { ColorPickerComponent } from 'ngx-color-picker';
import { SysQueContextMenuComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { Parameters } from '../add-family-information-types';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';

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
      sendClosePopupAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
      getLocalStorageData: jest.fn(),
      getHangerSetUpStatus: jest.fn().mockReturnValue(false),
    };
    const dockedState: SysqueElectricalState = {
      selectedSystem: 'system',
      selectedCategory: 'category',
      onlyFittingProcess: false,
      isHangerNeeded: false,
      categoryList: [
        {
          tabName: 'test',
          tabType: '',
          isCustomContent: '',
        },
      ],
      checkBoxConfigs: [],
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      systemList: [],
      fittingList: [],
      releaseVersion: '',
      isLicenseValid: false,
    };
    jest.spyOn(addFamilyInformationFacadeMock, 'getLocalStorageData').mockReturnValue(dockedState);
    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [
        HangerSpecificationFamilyInformation,
        MockComponent(SysquePropertiesListComponent),
        MockComponent(SysqueNumberBoxOptionsLineComponent),
        MockComponent(SysqueToggleButtonComponent),
        MockComponent(SysqueTextBoxDescriptionComponent),
        MockComponent(AlertComponent),
        MockComponent(DxButtonComponent),
        MockComponent(DxTabPanelComponent),
        MockComponent(ColorPickerComponent),
        MockComponent(SysQueContextMenuComponent),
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
    fixture = TestBed.createComponent(HangerSpecificationFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
      ReturnCode: 8,
      DialogType: 0,
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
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
        Length: '',
      },
      ReturnCode: 9,
      DialogType: 0,
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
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
        SystemShape: 'Conduit',
      },
      ReturnCode: 1,
      DialogType: 8,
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
    // Arrange
    const event = { value: '100', label: 'diameter' };

    // Act
    component.onMaxDiameterChanged(event);

    // Assert
    expect(component.item.diameter).toBe('100');
  });

  it('should update item.width when onMaxWidthChanged is called', () => {
    // Arrange
    const event = { value: '100', label: 'width' };

    // Act
    component.onMaxWidthChanged(event);

    // Assert
    expect(component.item.width).toBe('100');
  });

  it('should update item.width when onMaxDepthChanged is called', () => {
    // Arrange
    const event = { value: '100', label: 'depth' };

    // Act
    component.onMaxDepthChanged(event);

    // Assert
    expect(component.item.depth).toBe('100');
  });

  it('should update item.width when onRodDiameterChanged is called', () => {
    // Arrange
    const event = { value: '100', label: 'rodDiameter' };

    // Act
    component.onRodDiameterChanged(event);

    // Assert
    expect(component.item.rodDiameter).toBe('100');
  });

  it('should update item.descriptionInstance when onDescriptionInstanceChanged is called', () => {
    // Arrange
    const event = 'value1';

    // Act
    component.onInstanceDescriptionValueChanged(event);

    // Assert
    expect(component.item.descriptionInstance).toBe('value1');
  });

  it('should update item.descriptionType when onDescriptionTypeChanged is called', () => {
    // Arrange
    const event = 'value1';

    // Act
    component.onTypeDescriptionValueChanged(event);

    // Assert
    expect(component.item.descriptionType).toBe('value1');
  });

  it('should update item.spacing when onHangerSpacingChanged is called', () => {
    // Arrange
    const event = { value: 'value1', label: 'spacing' };

    // Act
    component.onHangerSpacingChanged(event);

    // Assert
    expect(component.item.spacing).toBe('value1');
  });

  it('should update item.distFromFittings when onDistFromFittingsChanged is called', () => {
    // Arrange
    const event = { value: 'value1', label: 'distFromFittings' };

    // Act
    component.onDistanceFromFittingsChanged(event);

    // Assert
    expect(component.item.distFromFittings).toBe('value1');
  });

  it('should update item.distFromCoupling when onDistFromCouplingChanged is called', () => {
    // Arrange
    const event = { value: 'value1', label: 'distFromCoupling' };

    // Act
    component.onDistanceFromCouplingsChanged(event);

    // Assert
    expect(component.item.distFromCoupling).toBe('value1');
  });

  it('should update item.distFromBeam when onDistFromBeamChanged is called', () => {
    // Arrange
    const event = { value: 'value1', label: 'distFromBeam' };

    // Act
    component.onDistanceFromEdgeOfBeamChanged(event);

    // Assert
    expect(component.item.distFromBeam).toBe('value1');
  });

  it('should update item.errorHangerRodLength when onLeadLengthChanged is called', () => {
    // Arrange
    const event = { value: 'value1', label: 'leadLength' };

    // Act
    component.onRodLengthChanged(event);

    // Assert
    expect(component.item.errorHangerRodLength).toBe('value1');
  });

  it('should update item.errorHangerColor when onHangerColorChanged is called', () => {
    // Arrange
    const event = '#000000';
    jest.spyOn(addFamilyInformationFacade, 'convertRGBAStringToIntARGB').mockReturnValue('0');

    // Act
    component.onColorChange(event);

    // Assert
    expect(component.item.errorHangerColor).toBe('0');
  });

  it('should update item.noOverride when onNoOverrideButtonClicked is called', () => {
    // Arrange
    const button = { enabled: true } as SysqueSwitchButtonVM;

    // Act
    component.onNoOverrideButtonClicked(button);

    // Assert
    expect(component.item.noOverride).toBe(true);
  });

  it('should call getItemLabelWithUnit', () => {
    // Act
    const result = component.getItemLabelWithUnit('100');

    // Assert
    expect(result).toBe('100"');
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    component.systemShape = 'Conduit';
    item.diameter = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.MAX_DIAMETER_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO
    );
  });

  it('should validate the input before doneclick', () => {
    component.systemShape = 'Ladder Cable Tray';
    // Arrange
    item.width = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.MAX_WIDTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO
    );
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    component.systemShape = 'Ladder Cable Tray';
    item.depth = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.MAX_DEPTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO
    );
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.spacing = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.HANGER_SPACING_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO
    );
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.distFromFittings = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.DISTANCE_FROM_FITTINGS_LABEL + GlobalConstants.SHOULD_BE_GREATER_OR_EQUAL_TO_ZERO
    );
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.distFromCoupling = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.DISTANCE_FROM_COUPLINGS_LABEL + GlobalConstants.SHOULD_BE_GREATER_OR_EQUAL_TO_ZERO
    );
  });

  it('should validate the input before doneclick', () => {
    // Arrange
    item.errorHangerRodLength = '-1';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(
      GlobalConstants.ROD_LENGTH_LABEL + GlobalConstants.SHOULD_BE_GREATER_THAN_ZERO
    );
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

  it('should call hideAlert', () => {
    // Act
    component.hideAlert();

    // Assert
    expect(component.warningMessage).toBe('');
  });
});

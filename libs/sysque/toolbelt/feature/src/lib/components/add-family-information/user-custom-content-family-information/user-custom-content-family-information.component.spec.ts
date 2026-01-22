/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserCustomContentFamilyInformation } from './user-custom-content-family-information.component';
import { IFamilyInformationItem, Param } from '../add-family-information-types';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { GlobalConstants } from '../../../constants/global-constants';
import { of, Subscription } from 'rxjs';
import { AddFamilyInformationReturnCodes } from '../../../models/family-information-model';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonComponent } from 'devextreme-angular';
import { SysquePropertiesListComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-properties-list';
import { SysqueNumberBoxOptionsLineComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-number-box-options-line';
import { SysqueDropdownConnectorsComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-dropdown-connectors';
import { SysqueToggleButtonComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-switch-button';
import { SysqueTextBoxDescriptionComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-text-area-description';
import { SysquePdfLocationComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-pdf-location';
import { MockComponent } from 'ng-mocks';
import { AlertComponent } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('UserCustomContentFamilyInformationComponent', () => {
  let component: UserCustomContentFamilyInformation;
  let fixture: ComponentFixture<UserCustomContentFamilyInformation>;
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
      getUserCustomContentConnectors: jest.fn(),
      saveFamilyInformationInXml: jest.fn(),
      updateItem: jest.fn(),
      openPdfFile: jest.fn(),
      getPdfLocationPath: jest.fn(),
      getUserCustomImage: jest.fn().mockReturnValue(of('')),
      windowResize: jest.fn(),
      sendClosePopupAction: jest.fn(),
      updateLocalStorage: jest.fn(),
      getUpdatedProjectParameters: jest.fn(),
      onClickedToOpenProjectData: jest.fn(),
    };

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    TestBed.configureTestingModule({
      declarations: [
        UserCustomContentFamilyInformation,
        MockComponent(SysquePropertiesListComponent),
        MockComponent(SysqueNumberBoxOptionsLineComponent),
        MockComponent(SysqueTextBoxDescriptionComponent),
        MockComponent(SysqueToggleButtonComponent),
        MockComponent(SysqueDropdownConnectorsComponent),
        MockComponent(SysquePdfLocationComponent),
        MockComponent(AlertComponent),
        MockComponent(DxButtonComponent)
      ],
      imports: [
        CommonModule
      ],
      providers: [
        { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserCustomContentFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
        SupportDisciplines: 'Electrical',
        Model: 'Model',
        NominalSize: '',
        PdfLocation: 'path',
        Guid: 'guid',
        AddedWireLength: '10',
      },
      ReturnCode: 1,
      DialogType: 3,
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

  it('should unsubscribe from getUserCustomImageSubscription when ngOnDestroy is called', () => {
    // Arrange
    component.getUserCustomImageSubscription = new Subscription();
    const spy = jest.spyOn(component.getUserCustomImageSubscription, 'unsubscribe');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should set image on button click if response is valid', () => {
    // Arrange
    const response = 'testBase64Image';
    jest.spyOn(addFamilyInformationFacade, 'getUserCustomImage').mockReturnValue(of(response));
    component.item.systemName = 'systemName';
    component.item.name = 'name';

    // Act
    component.onButtonClick();

    // Assert
    expect(component.image).toEqual('data:image/png;base64,' + response);
    expect(component.item.image).toEqual(response);
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value1', label: GlobalConstants.DISCIPLINE_LABEL });

    // Assert
    expect(component.item.supportDiscipline).toEqual('value1');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value2', label: GlobalConstants.PART_TYPE_LABEL });

    // Assert
    expect(component.item.fittingType).toEqual('value2');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value3', label: GlobalConstants.CATEGORY_LABEL });

    // Assert
    expect(component.item.category).toEqual('value3');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value4', label: GlobalConstants.MANUFACTURER_LABEL });

    // Assert
    expect(component.item.manufacturer).toEqual('value4');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value5', label: GlobalConstants.PART_ID_LABEL });

    // Assert
    expect(component.item.model).toEqual('value5');
  });

  it('should call onPropertiesValueChanged when onPropertiesValueChanged is called', () => {
    // Act
    component.onPropertiesValueChanged({ value: 'value6', label: GlobalConstants.NOMINAL_SIZE_LABEL });

    // Assert
    expect(component.item.nominalSize).toEqual('value6');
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

  it('should validate input before calling saveFamilyInformationInXml', () => {
    // Arrange
    component.item.addedWireLength = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_ADDED_WIRE_LENGTH);
  });

  it('should validate input before calling saveFamilyInformationInXml', () => {
    // Arrange
    component.item.addedWireLength = 'test';
    component.item.manufacturer = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_MANUFACTURER_NAME);
  });

  it('should validate input before calling saveFamilyInformationInXml', () => {
    // Arrange
    component.item.addedWireLength = 'test';
    component.item.manufacturer = 'test';
    component.item.model = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_PART_ID);
  });

  it('should validate input before calling saveFamilyInformationInXml', () => {
    // Arrange
    component.item.addedWireLength = 'test';
    component.item.manufacturer = 'test';
    component.item.model = 'test';
    component.item.nominalSize = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.ENTER_NOMINAL_SIZE);
  });

  it('should validate input before calling saveFamilyInformationInXml', () => {
    // Arrange
    component.item.addedWireLength = 'test';
    component.item.manufacturer = 'test';
    component.item.model = 'test';
    component.item.nominalSize = 'test';
    component.item.pdfLocation = '';

    // Act
    component.doneClick();

    // Assert
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.warningMessage).toBe(GlobalConstants.SELECT_PDF_PATH);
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

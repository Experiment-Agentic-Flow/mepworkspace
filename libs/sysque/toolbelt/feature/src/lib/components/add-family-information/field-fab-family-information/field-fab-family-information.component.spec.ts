/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldFabFamilyInformation } from './field-fab-family-information.component';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface';
import { IFamilyInformationItem } from '../add-family-information-types';
import { ImageDescriptionType } from "../../../../../../../shared/ui/src/lib/enums/image-description-type";
import { GlobalConstants } from '../../../constants/global-constants';
import { SysqueSwitchButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-switch-button-vm'
import { Subscription, of } from 'rxjs';

describe('AddFamilyInformationForImage', () => {
  let component: FieldFabFamilyInformation;
  let fixture: ComponentFixture<FieldFabFamilyInformation>;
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

  beforeEach(() => {
    const addFamilyInformationFacadeMock = {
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
      sendClosePopupAction: jest.fn()
    };

    TestBed.configureTestingModule({
      declarations: [FieldFabFamilyInformation],
      providers: [
        { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock },
      ],
    }).compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FieldFabFamilyInformation);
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

    it('should unsubscribe from selectedPathSubscription when ngOnDestroy is called', () => {
    component.selectedPathSubscription = new Subscription();
    const spy = jest.spyOn(component.selectedPathSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

  it('should unsubscribe from openPdfSubscription when ngOnDestroy is called', () => {
    component.openPdfSubscription = new Subscription();
    const spy = jest.spyOn(component.openPdfSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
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

  it('should call onAttachFileClicked when onAttachFileClicked is called', () => {
    jest.spyOn(addFamilyInformationFacade, 'getPdfLocationPath').mockReturnValue(of('test'));
    component.onAttachFileClicked();
    expect(addFamilyInformationFacade.getPdfLocationPath).toHaveBeenCalled();
  });

  it('should call onOpenPdf when onOpenPdf is called', () => {
    jest.spyOn(addFamilyInformationFacade, 'openPdfFile').mockReturnValue(of(7));
    component.onOpenPdf();
    expect(addFamilyInformationFacade.openPdfFile).toHaveBeenCalled();
  });

  it('should call onFieldFabConduitClicked when onFieldFabConduitClicked is called', () => {
    component.onFieldFabConduitClicked({ title: 'test', enabled: true, labelForDisabled: 'Off', labelForEnabled: 'On', hasOptionButton: false } as SysqueSwitchButtonVM);
    expect(component.item.isUpgradeFieldFabBend).toEqual("true");
  });

  it('should cal onWallTypeClicked when onWallTypeClicked is called', () => {
    component.onPanelCircuitClicked({ title: 'test', enabled: true, labelForDisabled: 'Off', labelForEnabled: 'On', hasOptionButton: false } as SysqueSwitchButtonVM);
    expect(component.item.panelCircuitChecked).toEqual(true);
  });

  it('should call onAlertCloseButtonClick when onAlertCloseButtonClick is called', () => {
    component.onAlertCloseButtonClick();
    expect(addFamilyInformationFacade.windowResize).toHaveBeenCalled();
  });

  it('should update length on onLengthValueChanged', () => {
    jest.spyOn(addFamilyInformationFacade, 'convertMmToFeet').mockReturnValue(100);
    component.onLengthValueChanged({ value: '100', label: 'Length' });
    expect(component.item.length).toEqual('100');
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
    const sizeRangeItems = [{ id: 1, isChecked: 0 , 'Diameter':1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4}, { id: 2, isChecked: 0 , 'Diameter':1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4}];
    component.dataGrid.sizeRangeItems = sizeRangeItems;
    jest.spyOn(addFamilyInformationFacade, 'convertSysqueSizeRangeItemsVMToFieldFab').mockReturnValue({ sizeRange: '1,1', bendRadius: '2,2', leadLength: '3,3', takeUp: '4,4' });
    component.onSizeRangeSelectedItems([{ id: 1 }]);
    expect(component.dataGrid.sizeRangeItems).toEqual([{ id: 1, isChecked: 1 , 'Diameter':1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4}, { id: 2, isChecked: 0 , 'Diameter':1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4}]);
  });

});

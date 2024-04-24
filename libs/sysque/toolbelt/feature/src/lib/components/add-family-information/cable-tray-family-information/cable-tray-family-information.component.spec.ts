/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { CableTrayFamilyInformation } from "./cable-tray-family-information.component";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { ImageDescriptionType } from "../../../../../../../shared/ui/src/lib/enums/image-description-type";

describe('AddFamilyInformation', () => {
  let component: CableTrayFamilyInformation;
  let fixture: ComponentFixture<CableTrayFamilyInformation>;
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
    DialogType: 0
  };

  beforeEach((() => {
    const addFamilyInformationFacadeMock = {
      showWindow: jest.fn(),
      convertCableTrayStringToSysqueSizeRangeVM: jest.fn(),
      convertCableTraySysqueSizeRangeVMToString: jest.fn(),
      getFamilyInformationItem: jest.fn().mockReturnValue(item),
      getFamilyInformationResponse: jest.fn().mockReturnValue(response),
      getCableTrayConnectors: jest.fn()
    };

    TestBed.configureTestingModule({
      declarations: [CableTrayFamilyInformation],
      providers: [
        { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock }
      ]
    })
      .compileComponents();

    addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CableTrayFamilyInformation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct initial properties', () => {
    expect(component.alertType).toBe(AlertType.Success);
    expect(component.warningMessage).toBe('Test message for add family information dialog');
  });

  it('should call showWindow on the facade when ngOnInit is called', () => {
    component.ngOnInit();

    expect(addFamilyInformationFacade.showWindow).toHaveBeenCalled();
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

});
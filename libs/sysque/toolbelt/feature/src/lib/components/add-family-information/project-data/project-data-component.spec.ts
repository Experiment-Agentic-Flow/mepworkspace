/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDataComponent } from './project-data-component';
import { PROJECT_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { of } from 'rxjs';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { GlobalConstants } from '../../../constants/global-constants';
import { IFamilyInformationItem, Param, ParamSize, Parameters } from '../add-family-information-types';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxButtonModule, DxSelectBoxModule, DxTooltipModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MockModule } from 'ng-mocks';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { AlertModule } from '../../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from "../../../../../../../shared/ui/src/lib/components/alert/alert-types";

describe('ProjectDataComponent', () => {
  let component: ProjectDataComponent;
  let fixture: ComponentFixture<ProjectDataComponent>;
  const item: IFamilyInformationItem = {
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
    itemType: 'ElectricalTypeItems',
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
    parameters: undefined,
    pushParameters: '',
    material: '',
    csvName: '',
    panelCircuitChecked: false,
    totalBendRun: '',
    addedWireLength: '',
    isEquipment: false,
    centerRadius: '',
    height: '',
    isFromEdit: false,
    isFromDuplicate: false,
    jBoxType: '',
    pdfLocation: '',
    isUpgradeFieldFabBend: false,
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
  const paramSize: ParamSize[] = [{ id: '1', value: 'size1' }];
  const revitParamList: Param[] = [
    {
      name: 'name',
      value: 'value',
      type: 'type',
      category: 'category',
      group: 'group',
      groupParameterUnder: 'groupParameterUnder',
      isInstance: 'isInstance',
      isShared: 'isShared',
      lstSizes: paramSize,
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    },
  ];

  const mockFacade = {
    getProjectParametersFromStorage: jest.fn().mockReturnValue({ updatedProjectParameters: [item], name: 'test' }),
    getFamilyInformationResponse: jest.fn().mockReturnValue(item),
    readParametersFromDocument: jest.fn().mockReturnValue(of(revitParamList)),
    sendPopupRoutingAction: jest.fn(),
    updateLocalStorage: jest.fn(),
    changeDialogDimensions: jest.fn(),
    closeWindow: jest.fn(),
    getStorage: jest.fn(),
    checkIfProjectDataIsPartialSaved: jest.fn().mockReturnValue(false),
    getEditFamilyItem: jest.fn().mockReturnValue(item),
    getAddProjectParameterResponse: jest.fn().mockReturnValue(revitParamList),
    getLocalProjectParametersFromStorage: jest.fn().mockReturnValue({ updatedProjectParameters: [item] }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectDataComponent],
      imports: [
        CommonModule,
        FormsModule,
        MockModule(DxSelectBoxModule),
        MockModule(DxButtonModule),
        MockModule(SysqueFrameModule),
        MockModule(SysqueTextButtonModule),
        MockModule(AlertModule),
        MockModule(DxTooltipModule)
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: PROJECT_DATA_FACADE_TOKEN, useValue: mockFacade }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default values', () => {
    expect(component.showCloseButton).toBeTruthy();
    expect(component.warningMessage).toBe('');
  });

  it('should fill paramsList with item parameters', () => {
    // Arrange
    const paramSize: ParamSize[] = [{ id: '1', value: 'size1' }];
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
          lstSizes: paramSize,
          isPushOption: true,
          index: 0,
          isPushedChecked: false
        },
      ],
    };

    component.editFamilyItem = {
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
      parameters: undefined,
      pushParameters: '',
      material: '',
      csvName: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      isEquipment: false,
      centerRadius: '',
      height: '',
      isFromEdit: false,
      isFromDuplicate: false,
      jBoxType: '',
      pdfLocation: '',
      isUpgradeFieldFabBend: false,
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

    component.editFamilyItem.parameters = paramList;
    component.editFamilyItem.itemType = 'ElectricalTypeItems';
    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    const revitParams = jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    jest.spyOn(mockFacade, 'updateLocalStorage');
    component.params$.subscribe((value) => {
      expect(value).toEqual(revitParamList);
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(familyItem).toHaveBeenCalled();
    expect(revitParams).toHaveBeenCalled();
  });

  it('should fill paramsList with item parameters update parameter list', () => {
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
          isPushedChecked: false
        },
      ],
    };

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
      parameters: [paramList],
      pushParameters: '',
      material: '',
      csvName: '',
      panelCircuitChecked: false,
      totalBendRun: '',
      addedWireLength: '',
      isEquipment: false,
      centerRadius: '',
      height: '',
      isFromEdit: false,
      isFromDuplicate: false,
    };

    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    const revitParams = jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));

    jest.spyOn(mockFacade, 'updateLocalStorage');
    component.params$.subscribe((value) => {
      expect(value).toEqual(revitParamList);
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(familyItem).toHaveBeenCalled();
    expect(revitParams).toHaveBeenCalled();
  });

  it('should return the index of the item in the params array', () => {
    // Arrange
    const paramSize: ParamSize[] = [{ id: '1', value: 'size1' }];
    const item: Param = {
      name: 'name',
      value: 'value',
      type: 'type',
      category: 'category',
      group: 'group',
      groupParameterUnder: 'groupParameterUnder',
      isInstance: 'isInstance',
      isShared: 'isShared',
      lstSizes: paramSize,
      isPushOption: true,
      index: 0,
      isPushedChecked: false
    };

    component.revitDocParameterList = [item];

    // Act
    const result = component.getSelectedParameter(item);

    // Assert
    expect(result).toBe('0');
  });

  it('should call facade.readParametersFromDocument and update params$ and revitDocParameterList for ElectricalTypeItems and shape is Ladder Cable Tray', () => {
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
          isPushedChecked: false
        },
      ],
    };

    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));

    component.editFamilyItem.itemType = 'ElectricalTypeItems';
    component.editFamilyItem.shape = 'Ladder Cable Tray';
    component.editFamilyItem.parameters = paramList;
    // Act
    component.onParameterDropDownOpened();

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalled();
    expect(familyItem).toHaveBeenCalled();

    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
    expect(component.revitDocParameterList).toEqual(revitParamList);
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should fetch parameters from storage and update revitDocParameterList', () => {
    // Arrange
    const mockResponse = {
      paramList: [
        { Name: 'Param1', Value: 'Value1', Type: 'Type1', Category: 'Category1' },
        { Name: 'Param2', Value: 'Value2', Type: 'Type2', Category: 'Category2' },
      ],
      response: 1,
    };
    const spy = jest.spyOn(mockFacade, 'getAddProjectParameterResponse').mockReturnValue(mockResponse);
    // Act
    component.onParameterDropDownOpened();

    // Assert
    expect(spy).toHaveBeenCalled();
    expect(component.revitDocParameterList.length).toBe(2);
    expect(component.revitDocParameterList[0].name).toBe('Param1');
    expect(component.revitDocParameterList[0].value).toBe('Value1');
    expect(component.revitDocParameterList[0].type).toBe('Type1');
    expect(component.revitDocParameterList[0].category).toBe('Category1');
    expect(component.revitDocParameterList[1].name).toBe('Param2');
    expect(component.revitDocParameterList[1].value).toBe('Value2');
    expect(component.revitDocParameterList[1].type).toBe('Type2');
    expect(component.revitDocParameterList[1].category).toBe('Category2');
  });

  it('should call facade.readParametersFromDocument and update params$ and revitDocParameterList for AddDefaultItem and shape is Ladder Cable Tray', () => {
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
          isPushedChecked: false
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.editFamilyItem.itemType = 'AddDefaultItem';
    component.editFamilyItem.shape = 'Ladder Cable Tray';
    component.editFamilyItem.parameters = paramList;
    jest.spyOn(mockFacade, 'getAddProjectParameterResponse').mockReturnValue(revitParamList);
    // Act
    component.onParameterDropDownOpened();

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalled();
    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
    expect(component.revitDocParameterList).toEqual(revitParamList);
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should call facade.readParametersFromDocument and update params$ and revitDocParameterList for ElectricalTypeItems and shape is Conduits', () => {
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
          isPushedChecked: false
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.editFamilyItem.itemType = 'ElectricalTypeItems';
    component.editFamilyItem.shape = 'Conduits';
    component.editFamilyItem.parameters = paramList;
    // Act
    component.onParameterDropDownOpened();

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalled();

    expect(component.revitDocParameterList).toEqual(revitParamList);
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should call facade.readParametersFromDocument and update params$ and revitDocParameterList for AddDefaultItem and shape is Conduits', () => {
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
          isPushedChecked: false
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.editFamilyItem.itemType = 'AddDefaultItem';
    component.editFamilyItem.shape = 'Conduits';
    component.editFamilyItem.parameters = paramList;
    // Act
    component.onParameterDropDownOpened();

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalled();

    expect(component.revitDocParameterList).toEqual(revitParamList);
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should have correct addRowButtonValues', () => {
    // Arrange
    const expectedButtonValues = {
      name: 'Add Row',
      width: '100%',
      isBordered: true,
      imageSrc: 'assets/img/slide_add.png',
      click: expect.any(Function),
    };

    // Act
    const actualButtonValues = component.addRowButtonValues;

    // Assert
    expect(actualButtonValues).toEqual(expectedButtonValues);
    expect(expectedButtonValues.width).toBe('100%');
    expect(expectedButtonValues.isBordered).toBeTruthy();
    expect(expectedButtonValues.imageSrc).toBe('assets/img/slide_add.png');
  });

  it('should return true if the item category includes all required categories', () => {
    // Arrange
    const item: Param = {
      name: 'name',
      value: 'value',
      type: 'type',
      category: 'Conduits,Conduit Fittings,Conduit Runs',
      group: 'group',
      groupParameterUnder: 'groupParameterUnder',
      isInstance: 'isInstance',
      isShared: 'isShared',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    // Act
    const result = component.isPushValueEnabled(item);

    // Assert
    expect(result).toBe(true);
  });

  it('should return true if the item Cable Tray includes all required categories', () => {
    // Arrange
    const item: Param = {
      name: 'name',
      value: 'value',
      type: 'type',
      category: 'Cable Trays,Cable Tray Fittings,Cable Tray Runs',
      group: 'group',
      groupParameterUnder: 'groupParameterUnder',
      isInstance: 'isInstance',
      isShared: 'isShared',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    // Act
    const result = component.isPushValueEnabled(item);

    // Assert
    expect(result).toBe(true);
  });

  it('should update the value of the parameter and set isOpened to false', () => {
    // Arrange
    const event = {
      event: 'change',
      value: {
        name: 'param1',
        type: 'string',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
      },
    };
    const item: Param = {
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
    component.projectParameters = [item];
    component.projectParameterList = [item];
    const mockSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [item] });
    // Act
    component.onProjectParameterValueChanged(event, item, 1);

    // Assert
    expect(component.projectParameterList[0].value).toBe('oldValue');
    expect(component.isParameterDropDownOpen).toBe(false);
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should update the value of the parameter and set isPushOption to false', () => {
    // Arrange
    const event = {
      event: 'change',
      value: {
        name: 'param1',
        type: 'string',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
      },
    };
    const item: Param = {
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

    component.projectParameterList = [
      {
        name: '',
        value: 'value14',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
        name: 'param2',
        value: 'value23',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      },
    ];
    const mockSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [item] });
    // Act
    component.onProjectParameterValueChanged(event, item, 0);

    // Assert
    expect(component.projectParameterList[0].value).toBe('');
    expect(component.isParameterDropDownOpen).toBe(false);
    expect(mockSpy).toHaveBeenCalled();
  });

  it('should update the value of the parameter and set isOpened to false for project parameter text value is empty', () => {
    // Arrange
    const event = {
      event: 'change',
      value: {
        name: 'param1',
        type: 'string',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
      },
    };
    const item: Param = {
      name: 'param1',
      value: '',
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
    const mockSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [item] });
    component.projectParameterList = [item];

    // Act
    component.onProjectParameterValueChanged(event, item, 1);

    // Assert
    expect(component.projectParameterList[0].value).toBe('');
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should update the value of the parameter and set isOpened to false for project parameter text and id is empty', () => {
    // Arrange
    const event = {
      event: 'change',
      value: {
        name: 'param1',
        type: 'string',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
      },
    };
    const item: Param = {
      name: '',
      value: '',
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
    component.projectParameterList = [item];

    // Act
    component.onProjectParameterValueChanged(event, item, 1);

    // Assert
    expect(component.projectParameterList[0].value).toBe('');
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should return true if the item name is found in the pushParameter list', () => {
    // Arrange
    const item: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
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
    component.editFamilyItem.pushParameters = 'param1';

    // Act
    const result = component.isPushValueChecked(item);

    // Assert
    expect(result).toBe(true);
  });

  it('should return true if the item name is not found in the pushParameter list', () => {
    // Arrange
    const item: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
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
    component.editFamilyItem.pushParameters = '';

    // Act
    const result = component.isPushValueChecked(item);

    // Assert
    expect(result).toBe(false);
  });

  it('should update the value of the parameter to an empty string', () => {
    // Arrange
    const event = { detail: true };
    const item: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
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
    component.projectParameterList = [item];

    // Act
    component.onPushValueChanged(event, item);

    // Assert
    expect(component.projectParameterList[0].value).toBe('value1');
  });

  it('should delete the project data item from projectParameterList', () => {
    // Arrange
    const projectDataItem: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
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
    component.projectParameterList = [projectDataItem];

    // Act
    component.deleteProjectParameter(projectDataItem);

    // Assert
    expect(component.projectParameterList.length).toBe(0);
  });

  it('should not modify project data', () => {
    // Arrange
    const projectDataItem: Param = {
      name: '',
      value: 'value1',
      type: 'type1',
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

    // Act
    component.modifyProjectParameterSizesData(projectDataItem);

    // Assert
    expect(component.warningMessage).toBe(GlobalConstants.INPUT_PARAMETER_NAME_ERROR);
  });

  it('should modify project data', () => {
    // Arrange
    const projectDataItem: Param = {
      name: 'param',
      value: 'value1',
      type: 'type1',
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
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');
    const sendPopupRoutingActionSpy = jest.spyOn(mockFacade, 'sendPopupRoutingAction');
    // Act
    component.modifyProjectParameterSizesData(projectDataItem);

    // Assert
    expect(component.warningMessage).toBe('');
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAM_TO_MODIFY, projectDataItem);
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith('Assign Project');
  });

  it('should remove the storage event listener', () => {
    // Arrange
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

    // Act
    component.ngOnDestroy();

    // Assert
    expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should reset the warning message and change dialog dimensions', () => {
    // Arrange
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions').mockReturnValue(605);

    // Act
    component.onDismissClick();

    // Assert
    expect(component.warningMessage).toBe('');
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(605);
  });

  it('should set the warning message to INPUT_PARAMETER_NAME_ERROR if any project parameter has an empty name', () => {
    // Arrange
    component.projectParameterList = [
      {
        name: '',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
        name: 'param2',
        value: 'value2',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      },
    ];

    // Act
    component.validateData();

    // Assert
    expect(component.warningMessage).toBe(GlobalConstants.INPUT_PARAMETER_NAME_ERROR);
  });

  it('should set the warning message to DUPLICATE_PARAMETER_ERRORS if there are duplicate project parameter names', () => {
    // Arrange
    component.projectParameterList = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
        name: 'param2',
        value: 'value2',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      },
      {
        name: 'param1',
        value: 'value3',
        type: 'type3',
        category: 'category3',
        group: 'group3',
        groupParameterUnder: 'groupParameterUnder3',
        isInstance: 'isInstance3',
        isShared: 'isShared3',
        lstSizes: [],
        isPushOption: true,
        index: 2,
        isPushedChecked: false
      },
    ];

    // Act
    component.validateData();

    // Assert
    expect(component.warningMessage).toBe(GlobalConstants.DUPLICATE_PARAMETER_ERRORS);
  });

  it('should set the warning message to INPUT_PARAMETER_VALUE_ERROR if any project parameter has an empty value', () => {
    // Arrange
    component.projectParameterList = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
        name: 'param2',
        value: '',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      },
    ];

    // Act
    component.validateData();

    // Assert
    expect(component.warningMessage).toBe(GlobalConstants.INPUT_PARAMETER_VALUE_ERROR);
  });

  it('should not set the warning message if all project parameters are valid', () => {
    // Arrange
    component.projectParameterList = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
        name: 'param2',
        value: 'value2',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      },
    ];

    // Act
    component.validateData();

    // Assert
    expect(component.warningMessage).toBe('');
  });

  it('should update the value of the project parameter and local parameter when onParameterValueChange is called', () => {
    const event = {
      target: {
        value: 'newValue',
      },
    };
    component.projectParameterList = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
        name: 'param2',
        value: 'value2',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      },
    ];
    const item: Param = {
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
    component.projectParameters = [item];
    const index = 0;
    jest.spyOn(mockFacade, 'updateLocalStorage').mockReturnValue({ updatedProjectParameters: [item] });

    component.onParameterValueChange(event as any, index);

    expect(component.projectParameterList[index].value).toEqual('newValue');
    expect(component.projectParameters[index].value).toEqual('newValue');
    expect(mockFacade.updateLocalStorage).toHaveBeenCalled();
  });
  it('should update localParams and call resetData when storage event is triggered with valid data', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.UPDATE_PROJECT_PARAMS_SIZES,
      oldValue: 'false',
      newValue: JSON.stringify('true'),
    });
    const item: Param = {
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
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [item] });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(getStorageSpy).toHaveBeenCalled();

    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.UPDATE_PROJECT_PARAMS_SIZES, 'false');
  });

  it('should validate data and save project parameters data when saveData is called', () => {
    // Arrange
    const item: Param = {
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
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [item] });
    jest.spyOn(component, 'validateData');
    jest.spyOn(component, 'saveProjectParametersData');
    const closeWindowSpy = jest.spyOn(mockFacade, 'closeWindow');

    // Act
    component.saveData();

    // Assert
    expect(component.validateData).toHaveBeenCalled();
    expect(component.saveProjectParametersData).toHaveBeenCalled();
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(getStorageSpy).toHaveBeenCalled();
  });

  it('should fill the projectParameterList with parameters', () => {
    // Arrange
    const item: Param = {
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
    jest.spyOn(mockFacade, 'getProjectParametersFromStorage').mockReturnValue({ updatedProjectParameters: [item] });
    component.projectParameters = [item];

    // Act
    component.fillParams();

    // Assert
    expect(component.projectParameterList.length).toBe(1);
    expect(component.projectParameterList[0].name).toBe('param1');
  });

  it('should call onParameterDropDownOpened method', () => {
    // Arrange
    const paramSize: ParamSize[] = [{ id: '1', value: 'size1' }];
    const item: Param[] = [
      {
        name: 'param1',
        value: '',
        type: 'string',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: paramSize,
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      },
      {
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
      },
    ];
    const getStorageSpy = jest
      .spyOn(mockFacade, 'getProjectParametersFromStorage')
      .mockReturnValue({ updatedProjectParameters: [item] });

    // Act
    component.fillParams();

    // Assert
    expect(getStorageSpy).toHaveBeenCalled();
  });

  it('should return true if event.lstSizes is defined and has length greater than 0', () => {
    const paramSize: ParamSize[] = [{ id: '1', value: 'size1' }];
    const event: Param = {
      lstSizes: paramSize,
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    const result = component.setClassForMultipleValueText(event);

    expect(result).toBe(true);
  });

  it('should return false if event.lstSizes is undefined', () => {
    const event: Param = {
      lstSizes: undefined,
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    const result = component.setClassForMultipleValueText(event);

    expect(result).toBe(false);
  });

  it('should return false if event.lstSizes has length 0', () => {
    const event: Param = {
      lstSizes: [],
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    const result = component.setClassForMultipleValueText(event);

    expect(result).toBe(false);
  });

  it('should return "Multiple values" if lstSizes is not empty', () => {
    const event: Param = {
      lstSizes: [
        { id: '1', value: 'size1' },
        { id: '2', value: 'size2' },
      ],
      value: 'Value',
      name: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    const result = component.getParameterTextValue(event);

    expect(result).toBe('Multiple values');
  });

  it('should return the value if lstSizes is empty', () => {
    const event: Param = {
      lstSizes: [],
      value: 'Value',
      name: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    const result = component.getParameterTextValue(event);

    expect(result).toBe('Value');
  });  

  it('should update local storage with project parameters and family item', () => {
    // Arrange
    const projectParameters = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      }
    ];
   
    component.projectParameters = projectParameters;
    component.editFamilyItem = item;
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.saveProjectParametersData();

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS, {
      updatedProjectParameters: projectParameters,
      name: item.name,
    });
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, item);
  });

  it('should update local storage with correct parameters', () => {
    // Arrange
    const projectParameters = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      }
    ];
    
    component.projectParameters = projectParameters;
    component.editFamilyItem = item;
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.saveProjectParametersData();

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS, {
      updatedProjectParameters: projectParameters,
      name: item.name,
    });
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, item);
  });

  it('should add a new row to the project parameter list', () => {
    const initialLength = component.projectParameterList.length;

    component.onAddRowClick();

    expect(component.projectParameterList.length).toBe(initialLength + 1);
  });

  it('should add a new row with the correct index', () => {
    const initialLength = component.projectParameterList.length;

    component.onAddRowClick();

    const newRow = component.projectParameterList[initialLength];
    expect(newRow.index).toBe(initialLength);
  });

  it('should update the project parameters in local storage', () => {
    const initialLength = component.projectParameters.length;

    component.onAddRowClick();

    const updatedProjectParameters = component.projectParameters;
    expect(updatedProjectParameters.length).toBe(initialLength + 1);
  });

  it('should return true if the event value is "Multiple values"', () => {
    const event: Param = {
      value: 'Multiple values',
      name: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };
    const result = component.setClassForMultipleValueText(event);
    expect(result).toBe(false);
  });

  it('should return false if the event value is not "Multiple values"', () => {
    const event: Param = {
      value: 'Single value',
      name: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };
    const result = component.setClassForMultipleValueText(event);
    expect(result).toBe(false);
  });

  it('should call sendPopupRoutingAction method with the correct parameter', () => {
    const sendPopupRoutingActionSpy = jest.spyOn(mockFacade, 'sendPopupRoutingAction');
    component.addNewProjectParameter();
    expect(sendPopupRoutingActionSpy).toHaveBeenCalledWith('Add New Project Parameter');
  });

  it('should call the facade methods and update the revitDocParameterList', () => {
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
          isPushedChecked: false
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.editFamilyItem.itemType = 'ElectricalTypeItems';
    component.editFamilyItem.shape = 'Conduit';
    component.editFamilyItem.parameters = paramList;
    // Act
    component.fetchRevitParameters();

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalled();
    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
    expect(component.revitDocParameterList).toEqual(revitParamList);
    expect(component.isParameterDropDownOpen).toBe(false);
  });

  it('should call the facade methods and update the revitDocParameterList', () => {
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
          isPushedChecked: false
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.editFamilyItem.itemType = 'ElectricalTypeItems';
    component.editFamilyItem.shape = GlobalConstants.LadderCableTray;
    component.editFamilyItem.parameters = paramList;
    // Act
    component.fetchRevitParameters();

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalled();
    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
    expect(component.revitDocParameterList).toEqual(revitParamList);
    expect(component.isParameterDropDownOpen).toBe(false);
  }); 

  it('should return the correct CSS class for odd index and isPushedChecked is true', () => {
    // Arrange
    const projectParameter: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: true
    };

    // Act
    const className = component.getClassForRow(1, projectParameter);

    // Assert
    expect(className).toBe(GlobalConstants.ODD_BACKGROUND_SELECTED);
  });

  it('should return the correct CSS class for odd index and isPushedChecked is false', () => {
    // Arrange
    const projectParameter: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    // Act
    const className = component.getClassForRow(1, projectParameter);

    // Assert
    expect(className).toBe(GlobalConstants.ODD_BACKGROUND_UNSELECTED);
  });

  it('should return the correct CSS class for even index and isPushedChecked is true', () => {
    // Arrange
    const projectParameter: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: true
    };

    // Act
    const className = component.getClassForRow(2, projectParameter);

    // Assert
    expect(className).toBe(GlobalConstants.EVEN_BACKGROUND_SELECTED);
  });

  it('should return the correct CSS class for even index and isPushedChecked is false', () => {
    // Arrange
    const projectParameter: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    // Act
    const className = component.getClassForRow(2, projectParameter);

    // Assert
    expect(className).toBe(GlobalConstants.EVEN_BACKGROUND_UNSELECTED);
  });

  it('should return the correct alert object when warningMessage and alertStatus are set', () => {
    // Arrange
    component.warningMessage = 'Test warning message';
    component.alertStatus = AlertStatus.Warning;

    // Act
    const alert = component.alert;

    // Assert
    expect(alert).toEqual({
      message: 'Test warning message',
      type: AlertStatus.Warning,
      isDismissable: true,
    });
  });

  it('should set isLoaded to true after the view has been initialized', () => {
    // Arrange
    component.isLoaded = false;

    // Act
    component.ngViewAfterInit();

    // Assert
    expect(component.isLoaded).toBe(true);
  });

  it('should return false if category does not include required items', () => {
    const projectParameter: Param = {
      category: 'Pipes,Pipe Fittings,Pipe Runs',
      name: '',
      value: '',
      type: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: [],
      isPushOption: false,
      index: 0,
      isPushedChecked: false
    };

    const result = component.isPushValueEnabled(projectParameter);

    expect(result).toBe(false);
  });

  it('should update the value of the parameter to an empty string', () => {
    // Arrange
    const event = { detail: false };
    const item: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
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
    component.projectParameterList = [item];

    // Act
    component.onPushValueChanged(event, item);

    // Assert
    expect(component.projectParameterList[0].value).toBe('value1');
  });

  it('should not proceed if validateData returns false', () => {
    // Arrange
    jest.spyOn(component, 'validateData').mockReturnValue(false);
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');
    const saveProjectParametersDataSpy = jest.spyOn(component, 'saveProjectParametersData');
    const closeWindowSpy = jest.spyOn(mockFacade, 'closeWindow');

    // Act
    component.saveData();

    // Assert
    expect(component.validateData).toHaveBeenCalled();
    expect(saveProjectParametersDataSpy).not.toHaveBeenCalled();
  });

  it('should update project parameters from local storage and update local storage with modified parameters', () => {
    // Arrange
    const localProjectParameters = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      }
    ];
    const projectParameterList = [
      {
        name: 'param1',
        value: 'newValue1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      }
    ];
    component.projectParameterList = projectParameterList;
    jest.spyOn(mockFacade, 'getLocalProjectParametersFromStorage').mockReturnValue({ updatedProjectParameters: localProjectParameters });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.saveLocalProjectParametersData();

    // Assert
    expect(component.projectParameters[0].value).toBe('newValue1');
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.LOCAL_PROJECT_PARAMS, {
      updatedProjectParameters: component.projectParameters,
      name: component.editFamilyItem.name,
    });
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, component.editFamilyItem);
  });

  it('should not update project parameters if no matching parameter is found in projectParameterList', () => {
    // Arrange
    const localProjectParameters = [
      {
        name: 'param1',
        value: 'value1',
        type: 'type1',
        category: 'category1',
        group: 'group1',
        groupParameterUnder: 'groupParameterUnder1',
        isInstance: 'isInstance1',
        isShared: 'isShared1',
        lstSizes: [],
        isPushOption: true,
        index: 0,
        isPushedChecked: false
      }
    ];
    const projectParameterList = [
      {
        name: 'param2',
        value: 'newValue2',
        type: 'type2',
        category: 'category2',
        group: 'group2',
        groupParameterUnder: 'groupParameterUnder2',
        isInstance: 'isInstance2',
        isShared: 'isShared2',
        lstSizes: [],
        isPushOption: true,
        index: 1,
        isPushedChecked: false
      }
    ];
    component.projectParameterList = projectParameterList;
    jest.spyOn(mockFacade, 'getLocalProjectParametersFromStorage').mockReturnValue({ updatedProjectParameters: localProjectParameters });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.saveLocalProjectParametersData();

    // Assert
    expect(component.projectParameters[0].value).toBe('value1');
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.LOCAL_PROJECT_PARAMS, {
      updatedProjectParameters: component.projectParameters,
      name: component.editFamilyItem.name,
    });
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, component.editFamilyItem);
  });

  it('should delete project parameter', () => {
    const projectDataItem: Param = {
      name: 'param1',
      value: 'value1',
      type: 'type1',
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
    component.projectParameterList = [projectDataItem];
    component.projectParameters = [{ name: 'param1', value: 'value1', index: 0 } as Param];
    component.editFamilyItem = { name: 'test' } as IFamilyInformationItem;
    component.editFamilyItem.pushParameters = 'param1, param2';

    component.deleteProjectParameter(projectDataItem);

    expect(component.projectParameterList.length).toBe(0);
    expect(component.projectParameters.length).toBe(0);
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.LOCAL_PROJECT_PARAMS, {
      updatedProjectParameters: component.projectParameters,
      name: 'test',
    });
  });


 it('should add a new row to the project parameter list', () => {
    component.projectParameterList = [];
    component.projectParameters = [];
    component.editFamilyItem = { name: 'test' } as IFamilyInformationItem;

    component.onAddRowClick();

    expect(component.projectParameterList.length).toBe(1);
    expect(component.projectParameters.length).toBe(1);
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.LOCAL_PROJECT_PARAMS, {
      updatedProjectParameters: component.projectParameters,
      name: 'test',
    });
  });
});

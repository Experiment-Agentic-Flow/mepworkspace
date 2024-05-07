/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDataComponent } from './project-data-component';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { PROJECT_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { of } from 'rxjs';
import { Item, Param, Parameters } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';

describe('ProjectDataComponent', () => {
  let component: ProjectDataComponent;
  let fixture: ComponentFixture<ProjectDataComponent>;
  const item: Item = {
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
    oldMaterial: '',
    parameters: undefined,
    csvName: '',
  };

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
      lstSizes: [],
      isPushOption: true,
    },
  ];
  const mockFacade = {
    showWindow: jest.fn(),
    getStorage: jest.fn(),
    getFamilyInformationResponse: jest.fn().mockReturnValue(item),
    readParametersFromDocument: jest.fn().mockReturnValue(of(revitParamList)),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectDataComponent],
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
    expect(component.warningMessage).toBe('This is a warning message.');
    expect(component.shouldShowAlert).toBeFalsy();
    // Add more expectations for other default values
  });

  it('should call facade.showWindow() on ngOnInit', () => {
    jest.spyOn(mockFacade, 'showWindow');
    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    const revitParams = jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.ngOnInit();
    expect(mockFacade.showWindow).toHaveBeenCalled();
  });

  it('should call showWindow method of panelDataFacade on initialization', () => {
    const spy = jest.spyOn(mockFacade, 'showWindow');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should fill paramsList with item parameters', () => {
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
        },
      ],
    };

    component.item = {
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
      oldMaterial: '',
      parameters: paramList,
      csvName: '',
    };
    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    const revitParams = jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.params$.subscribe((value) => {
      expect(value).toEqual(revitParamList);
    });

    component.item.parameters = paramList;
    // Act
    component.ngOnInit();

    // Assert
    expect(familyItem).toHaveBeenCalled();
    expect(revitParams).toHaveBeenCalled();
  });

  it('should initialize data', () => {
    // Arrange
    const dockedState = new SysqueElectricalState();

    const params: Param[] = [];
    const paramsList: Param[] = [];

    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    const revitParams = jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.initializeData();
    component.params$.subscribe((value) => {
      expect(value).toEqual(revitParamList);

      // Assert
      expect(component.dockedState).toEqual(dockedState);
      expect(component.item).toEqual(item);
      expect(component.params).toEqual(params);
      expect(component.paramsList).toEqual(paramsList);
      expect(component.isInitialized).toBe(true);
      expect(familyItem).toHaveBeenCalled();
      expect(revitParams).toHaveBeenCalled();
    });
  });

  it('should return the index of the item in the params array', () => {
    // Arrange
    const item: Param = {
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
    };

    component.params = [item];

    // Act
    const result = component.getSelected(item);

    // Assert
    expect(result).toBe('0');
  });

  it('should call facade.readParametersFromDocument and update params$ and params', () => {
    // Arrange
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));

    // Act
    component.onParameterOpened(null);

    // Assert
    expect(mockFacade.readParametersFromDocument).toHaveBeenCalledWith('Cable Trays');
    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
    expect(component.params).toEqual(revitParamList);
    expect(component.isOpened).toBe(false);
  });

  it('should return false if the item type is "AddDefaultItem" and the current category is "Cable Tray" or "Conduits"', () => {
    // Arrange
    component.item.itemType = 'AddDefaultItem';
    component.item = item;

    // Act
    const result = component.checkCategory();

    // Assert
    expect(result).toBe(false);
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

  it('should add a new row to paramsList when onAddRowClick is called', () => {
    // Arrange

    component.paramsList = revitParamList;
    const initialParamsListLength = component.paramsList.length;

    // Act
    component.onAddRowClick();

    // Assert
    expect(component.paramsList.length).toBe(initialParamsListLength + 1);
    expect(component.paramsList[initialParamsListLength]).toEqual({
      name: '',
      value: '',
      type: '',
      category: '',
      group: '',
      groupParameterUnder: '',
      isInstance: '',
      isShared: '',
      lstSizes: [],
      isPushOption: component.checkCategory(),
    });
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
    };

    // Act
    const result = component.isEnablePushValue(item);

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
    };

    // Act
    const result = component.isEnablePushValue(item);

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
    };
    component.isInitialized = true;
    component.paramsList = [item];

    // Act
    component.onProjectValueChanged(event, item, 1);

    // Assert
    expect(component.paramsList[0].value).toBe('oldValue');
    expect(component.isOpened).toBe(false);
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
      value: '',
      type: 'string',
      category: 'category1',
      group: 'group1',
      groupParameterUnder: 'groupParameterUnder1',
      isInstance: 'isInstance1',
      isShared: 'isShared1',
      lstSizes: [],
      isPushOption: true,
    };
    component.isInitialized = true;
    component.paramsList = [item];

    // Act
    component.onProjectValueChanged(event, item, 1);

    // Assert
    expect(component.paramsList[0].value).toBe('');
    expect(component.isOpened).toBe(false);
  });

  it('should return true if the item name is found in the oldMaterial list', () => {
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
    };
    component.isInitialized = true;
    component.item.oldMaterial = 'param1';

    // Act
    const result = component.isCheckedPushValue(item);

    // Assert
    expect(result).toBe(true);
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
    };
    component.paramsList = [item];

    // Act
    component.onPushValueChanged(event, item);

    // Assert
    expect(component.paramsList[0].value).toBe('');
  });

  it('should delete the project data item from paramsList', () => {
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
    };
    component.paramsList = [projectDataItem];

    // Act
    component.deleteProjectData(projectDataItem);

    // Assert
    expect(component.paramsList.length).toBe(0);
  });
});

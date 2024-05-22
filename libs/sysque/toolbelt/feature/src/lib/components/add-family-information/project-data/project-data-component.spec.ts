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
    itemType: 'ElectricalTypeItems',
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
    jBoxType: ''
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
      index: 0,
    },
  ];

  const mockFacade = {
    getStorage: jest.fn(),
    getFamilyInformationResponse: jest.fn().mockReturnValue(item),
    readParametersFromDocument: jest.fn().mockReturnValue(of(revitParamList)),
    onModifyMenuItemClick: jest.fn(),
    updateLocalStorage: jest.fn(),
    changeDialogDimensions: jest.fn(),
    closeWindow: jest.fn(),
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
    expect(component.warningMessage).toBe('');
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
          index: 0,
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
      jBoxType: ''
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
      index: 0,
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
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.editFamilyItem.itemType = 'AddDefaultItem';
    component.editFamilyItem.shape = 'Ladder Cable Tray';
    component.editFamilyItem.parameters = paramList;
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
    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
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
    expect(component.params$).toBeDefined();
    component.params$.subscribe((data) => {
      expect(data).toEqual(revitParamList);
    });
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
    };
    component.projectParameters = [item];
    component.projectParameterList = [item];
    const mockSpy = jest.spyOn(mockFacade, 'getStorage').mockReturnValue([item]);
    // Act
    component.onProjectParameterValueChanged(event, item, 1);

    // Assert
    expect(component.projectParameterList[0].value).toBe('oldValue');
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
    };
    const mockSpy = jest.spyOn(mockFacade, 'getStorage').mockReturnValue([item]);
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
    };
    component.projectParameterList = [item];

    // Act
    component.onPushValueChanged(event, item);

    // Assert
    expect(component.projectParameterList[0].value).toBe('');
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
    };

    // Act
    component.modifyProjectParameterSizesData(projectDataItem);

    // Assert
    expect(component.warningMessage).toBe('Please enter the values for the selected parameter');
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
    };
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');
    const onModifyMenuItemClickSpy = jest.spyOn(mockFacade, 'onModifyMenuItemClick');
    // Act
    component.modifyProjectParameterSizesData(projectDataItem);

    // Assert
    expect(component.warningMessage).toBe('');
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, [projectDataItem]);
    expect(onModifyMenuItemClickSpy).toHaveBeenCalledWith('dialog/assign-project-data', 520, 625);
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
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');

    // Act
    component.onDismissClick();

    // Assert
    expect(component.warningMessage).toBe('');
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(590);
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
    };
    component.projectParameters = [item];
    const index = 0;
    jest.spyOn(mockFacade, 'updateLocalStorage');

    component.onParameterValueChange(event as any, index);

    expect(component.projectParameterList[index].value).toEqual('newValue');
    expect(component.projectParameters[index].value).toEqual('newValue');
    expect(mockFacade.updateLocalStorage).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS, component.projectParameters);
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
    };
    const getStorageSpy = jest.spyOn(mockFacade, 'getStorage').mockReturnValue([item]);
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(getStorageSpy).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS);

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
    };
    const getStorageSpy = jest.spyOn(mockFacade, 'getStorage').mockReturnValue([item]);
    jest.spyOn(component, 'validateData');
    jest.spyOn(component, 'saveProjectParametersData');
    const closeWindowSpy = jest.spyOn(mockFacade, 'closeWindow');

    // Act
    component.saveData();

    // Assert
    expect(component.validateData).toHaveBeenCalled();
    expect(component.saveProjectParametersData).toHaveBeenCalled();
    expect(closeWindowSpy).toHaveBeenCalled();
    expect(getStorageSpy).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS);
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
    };
    jest.spyOn(mockFacade, 'getStorage').mockReturnValue([item]);
    component.projectParameters = [item];

    // Act
    component.fillParams();

    // Assert
    expect(component.projectParameterList.length).toBe(1);
    expect(component.projectParameterList[0].name).toBe('param1');
  });

  it('should set the value to "Multiple values" if parameter value is empty and lstSizes is not empty', () => {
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
      },
    ];
    const getStorageSpy = jest.spyOn(mockFacade, 'getStorage').mockReturnValue([item]);
    component.projectParameters = item;

    // Act
    component.fillParams();

    // Assert
    expect(component.projectParameterList[0].value).toBe('Multiple values');
    expect(component.projectParameterList[1].value).toBe('oldValue');
    expect(getStorageSpy).toHaveBeenCalledWith(GlobalConstants.PROJECT_PARAMS);
  });

  it('should call onParameterDropDownOpened method', () => {
    // Arrange
    jest.spyOn(component, 'onParameterDropDownOpened');

    // Act
    component.fillParams();

    // Assert
    expect(component.onParameterDropDownOpened).toHaveBeenCalled();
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
      index: 0
    };
    const result = component.setClassForMultipleValueText(event);
    expect(result).toBe(true);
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
      index: 0
    };
    const result = component.setClassForMultipleValueText(event);
    expect(result).toBe(false);
  });
});

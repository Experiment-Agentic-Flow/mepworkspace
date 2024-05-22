/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectDataComponent } from './project-data-component';
import { PROJECT_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { of } from 'rxjs';
import { ImageDescriptionType } from '../../../../../../../shared/ui/src/lib/enums/image-description-type';
import { GlobalConstants } from '../../../constants/global-constants';
import { IFamilyInformationItem, Param, Parameters } from '../add-family-information-types';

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
    getStorage: jest.fn(),
    getFamilyInformationResponse: jest.fn().mockReturnValue(item),
    readParametersFromDocument: jest.fn().mockReturnValue(of(revitParamList)),
    onModifyMenuItemClick: jest.fn(),
    updateLocalStorage: jest.fn(),
    changeDialogDimensions: jest.fn(),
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
    expect(component.shouldShowAlert).toBeFalsy();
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
        },
      ],
    };

    const familyItem = jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));

    component.item.itemType = 'ElectricalTypeItems';
    component.item.shape = 'Ladder Cable Tray';
    component.item.parameters = paramList;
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
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.item.itemType = 'AddDefaultItem';
    component.item.shape = 'Ladder Cable Tray';
    component.item.parameters = paramList;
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
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.item.itemType = 'ElectricalTypeItems';
    component.item.shape = 'Conduits';
    component.item.parameters = paramList;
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
        },
      ],
    };

    jest.spyOn(mockFacade, 'getFamilyInformationResponse').mockReturnValue(item);
    jest.spyOn(mockFacade, 'readParametersFromDocument').mockReturnValue(of(revitParamList));
    component.item.itemType = 'AddDefaultItem';
    component.item.shape = 'Conduits';
    component.item.parameters = paramList;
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
    };
    component.projectParameterList = [item];

    // Act
    component.onProjectParameterValueChanged(event, item, 1);

    // Assert
    expect(component.projectParameterList[0].value).toBe('oldValue');
    expect(component.isParameterDropDownOpen).toBe(false);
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
    };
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
    };
    component.item.pushParameters = 'param1';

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
    };
    component.item.pushParameters = '';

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
    };

    // Act
    component.modifyProjectParameterSizesData(projectDataItem);

    // Assert
    expect(component.warningMessage).toBe('Please enter the values for the selected parameter');
    expect(component.shouldShowAlert).toBe(true);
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
    };
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');
    const onModifyMenuItemClickSpy = jest.spyOn(mockFacade, 'onModifyMenuItemClick');
    // Act
    component.modifyProjectParameterSizesData(projectDataItem);

    // Assert
    expect(component.shouldShowAlert).toBe(false);
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM, projectDataItem);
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
});

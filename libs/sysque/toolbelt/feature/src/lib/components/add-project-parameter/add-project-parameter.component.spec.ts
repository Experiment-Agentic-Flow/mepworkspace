/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddProjectParameterComponent } from './add-project-parameter.component';
import { PROJECT_DATA_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { of } from 'rxjs';
import { ProjectParameterDataItems } from '../../models/add-project-parameter-items';
import { ParamCategory } from '../../models/add-project-parameter-category';
import { GlobalConstants } from '../../constants/global-constants';
import { ProjectDataParamInfo } from '../../models/add-project-data-params-info';
import { ProjectParameterInfo } from '../../models/add-project-parameter-info';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonComponent, DxListComponent, DxRadioGroupComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { AlertComponent } from '../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('AddProjectParameterComponent', () => {
  let component: AddProjectParameterComponent;
  let fixture: ComponentFixture<AddProjectParameterComponent>;
  const mockProjectParametersData: ProjectParameterDataItems = {
    projectParameterDataItems: {
      discipline: ['Common', 'Structural', 'HVAC', 'Energy', 'Electrical', 'Piping', 'Infrastructure'],
      common: ['Text', 'Integer', 'Number', 'Length', 'Area', 'Volume'],
      structural: ['Force', 'Linear Force', 'Area Force', 'Moment', 'Stress', 'Unit Weight'],
      hvac: ['Density', 'Friction', 'Power', 'Power Density', 'Pressure', 'Temperature', 'Velocity'],
      energy: ['Energy', 'Coefficient of Heat Transfer', 'Thermal Resistance', 'Thermal Mass', 'Thermal Conductivity'],
      electrical: [
        'Current',
        'Electrical Potential',
        'Frequency',
        'Illuminance',
        'Luminous Flux',
        'Power',
        'Apparent Power',
      ],
      piping: ['Density', 'Flow', 'Friction', 'Pressure', 'Temperature'],
      infrastructure: ['Stationing'],
    },
  };
  const mockParamCategory: ParamCategory[] = [
    {
      name: 'Cable Trays',
      isChecked: false,
    },
    {
      name: 'Cable Trays Fittings',
      isChecked: false,
    },
    {
      name: 'Conduit',
      isChecked: false,
    },
  ];

  const definitionParam: ProjectDataParamInfo[] = [
    {
      paramKey: '',
      paramValue: 'Dimensions',
    },
    {
      paramKey: '',
      paramValue: 'Identity Data',
    },
    {
      paramKey: '',
      paramValue: 'Mechanical',
    },
  ];

  const builtinParam: ProjectDataParamInfo[] = [
    {
      paramKey: '',
      paramValue: 'Materials and Finishes',
    },
    {
      paramKey: '',
      paramValue: 'Identity Data',
    },
    {
      paramKey: '',
      paramValue: 'Graphics',
    },
  ];

  const mockFacade = {
    updateLocalStorage: jest.fn(),
    getBuiltInGroupParameters: jest.fn().mockReturnValue(of([builtinParam])),
    getDefinitionGroupParameters: jest.fn().mockReturnValue(of([definitionParam])),
    initializeAddProjectParametersFromJson: jest.fn().mockReturnValue(of([mockProjectParametersData])),
    closeWindow: jest.fn(),
    getStorage: jest.fn().mockReturnValue(of('Cable Trays')),
    changeDialogDimensions: jest.fn().mockReturnValue(of([])),
    getParamCategories: jest.fn().mockReturnValue(of([mockParamCategory])),
    addProjectParameter: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AddProjectParameterComponent,
        MockComponent(DxRadioGroupComponent),
        MockComponent(DxSelectBoxComponent),
        MockComponent(DxListComponent),
        MockComponent(DxButtonComponent),
        MockComponent(AlertComponent)
      ],
      imports: [
        CommonModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: PROJECT_DATA_FACADE_TOKEN, useValue: mockFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddProjectParameterComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize component properties', () => {
    // Arrange
    component.selectedParameterCategories = [];
    const getStorageSpy = jest.spyOn(mockFacade, 'getStorage').mockReturnValue('Cable Trays');
    const getParamCategoriesSpy = jest.spyOn(mockFacade, 'getParamCategories').mockReturnValue(of([mockParamCategory]));
    const getDefinitionGroupParametersSpy = jest
      .spyOn(mockFacade, 'getDefinitionGroupParameters')
      .mockReturnValue(of(definitionParam));
    const getBuiltInGroupParametersSpy = jest
      .spyOn(mockFacade, 'getBuiltInGroupParameters')
      .mockReturnValue(of(builtinParam));
    const initializeAddProjectParametersSpy = jest
      .spyOn(mockFacade, 'initializeAddProjectParametersFromJson')
      .mockReturnValue(of([mockProjectParametersData]));
    GlobalConstants.PROJECT_DATA_CURRENT_CATEGORY = 'Cable Trays';
    component.paramCategories$.subscribe((value) => {
      expect(value).toEqual(mockParamCategory);
    });
    component.definitionGroupParameters$.subscribe((value) => {
      expect(value).toEqual(definitionParam);
    });
    component.builtInGroupParameters$.subscribe((value) => {
      expect(value).toEqual(builtinParam);
    });
    component.definitionGroupParameters$.subscribe((value) => {
      expect(value).toEqual(definitionParam);
    });
    component.addProjectParametersFromJson$.subscribe((value) => {
      expect(value).toEqual(mockProjectParametersData);
    });

    // Act
    component.ngOnInit();

    // Assert
    expect(getStorageSpy).toHaveBeenCalledWith('Cable Trays');
    expect(getParamCategoriesSpy).toHaveBeenCalled();
    expect(getDefinitionGroupParametersSpy).toHaveBeenCalled();
    expect(getBuiltInGroupParametersSpy).toHaveBeenCalled();
    expect(initializeAddProjectParametersSpy).toHaveBeenCalled();
    expect(component.disciplines).toEqual(mockProjectParametersData.projectParameterDataItems.discipline);
    expect(component.parameterGroups).toEqual(['Dimensions', 'Identity Data', 'Mechanical']);
    expect(component.groupings).toEqual(['Graphics', 'Identity Data', 'Materials and Finishes']);
    expect(component.parameterCategories).toEqual(['Text', 'Integer', 'Number', 'Length', 'Area', 'Volume']);
    expect(component.projectParameterInfo.parameterCategory).toEqual('Text');
    expect(component.projectParameterInfo.categorySet).toEqual('Cable Trays');
    expect(component.projectParameterInfo.grouping).toEqual('Identity Data');
    expect(component.projectParameterInfo.parameterGroup).toEqual('Identity Data');
    expect(component.projectParameterInfo.isShared).toEqual(true);
  });

  it('should return the correct parameter categories for different disciplines', () => {
    // Arrange
    const disciplines = ['Structural', 'HVAC', 'Energy', 'Electrical', 'Piping', 'Infrastructure'];
    const expectedCategories = [
      mockProjectParametersData.projectParameterDataItems.structural,
      mockProjectParametersData.projectParameterDataItems.hvac,
      mockProjectParametersData.projectParameterDataItems.energy,
      mockProjectParametersData.projectParameterDataItems.electrical,
      mockProjectParametersData.projectParameterDataItems.piping,
      mockProjectParametersData.projectParameterDataItems.infrastructure,
    ];

    // Act
    const results = disciplines.map((discipline) => component.getParameterCategories(discipline));

    // Assert
    results.forEach((result, index) => {
      expect(result).toEqual(expectedCategories[index]);
    });
  });

  it('should log the parameter name', () => {
    // Arrange
    const parameterName = 'Parameter 1';

    // Act
    component.onParameterNameValueChange(parameterName);

    // Assert
    expect(component.projectParameterInfo.projectParameterName).toEqual(parameterName);
  });

  it('should update parameterCategories when discipline value changes', () => {
    // Arrange
    const mockDiscipline = GlobalConstants.Common;
    const expectedParameterCategories = mockProjectParametersData.projectParameterDataItems.common;

    // Act
    component.onDisciplineValueChanged({ value: mockDiscipline });

    // Assert
    expect(component.parameterCategories).toEqual(expectedParameterCategories);
  });

  it('should log the selected parameter category', () => {
    // Arrange
    const parameterCategory = 'Text';
    const consoleSpy = jest.spyOn(console, 'log');

    // Act
    component.onParameterCategoryValueChanged({ value: parameterCategory });

    // Assert
    expect(component.projectParameterInfo.parameterCategory).toEqual(parameterCategory);
  });

  it('should log the selected parameter group', () => {
    // Arrange
    const parameterGroup = 'Group 1';
    const consoleSpy = jest.spyOn(console, 'log');

    // Act
    component.onParameterGroupValueChanged({ value: parameterGroup });

    // Assert
    expect(component.projectParameterInfo.parameterGroup).toEqual(parameterGroup);
  });

  it('should log the selected grouping', () => {
    // Arrange
    const grouping = 'Grouping 1';
    const consoleSpy = jest.spyOn(console, 'log');

    // Act
    component.onGroupingValueChanged({ value: grouping });

    // Assert
    expect(component.projectParameterInfo.grouping).toEqual(grouping);
  });

  it('should update added items when categories list selection changes', () => {
    // Arrange
    const addedItems = ['Category 1', 'Category 2'];
    const removedItems = [];
    const mockEvent = {
      addedItems,
      removedItems,
    };
 

    // Act
    component.onCategoriesListSelectionChanged(mockEvent);

    // Assert
    expect(component.projectParameterInfo.categorySet).toEqual('Category 1,Category 2');
  });

  it('should update added items when categories list selection changes', () => {
    // Arrange
    const addedItems = ['Category 1'];
    const removedItems = [];
    const mockEvent = {
      addedItems,
      removedItems,
    };
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: 'Parameter Name',
      categorySet: '',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.projectParameterInfo = mockProjectParameterInfo;
 
    // Act
    component.onCategoriesListSelectionChanged(mockEvent);

    // Assert
    expect(component.projectParameterInfo.categorySet).toEqual('Category 1');
  });

  it('should update added items when categories list selection changes', () => {
    // Arrange
    const addedItems = ['Category 1'];
    const removedItems = [];
    const mockEvent = {
      addedItems,
      removedItems,
    };
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: 'Parameter Name',
      categorySet: 'Category 2',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.projectParameterInfo = mockProjectParameterInfo;
 
    // Act
    component.onCategoriesListSelectionChanged(mockEvent);

    // Assert
    expect(component.projectParameterInfo.categorySet).toEqual('Category 2,Category 1');
  }); 

  it('should update removed items when categories list selection changes', () => {
    // Arrange
    const addedItems = [];
    const removedItems = ['Category 1', 'Category 2'];
    const mockEvent = {
      addedItems,
      removedItems,
    };
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: 'Parameter Name',
      categorySet: 'Category 1,Category 2,Cable Trays',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.projectParameterInfo = mockProjectParameterInfo;

    // Act
    component.onCategoriesListSelectionChanged(mockEvent);

    // Assert
    expect(component.projectParameterInfo.categorySet).toEqual('Cable Trays');
  });

  it('should update removed items when categories list selection changes', () => {
    // Arrange
    const addedItems = [];
    const removedItems = ['Category 1'];
    const mockEvent = {
      addedItems,
      removedItems,
    };
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: 'Parameter Name',
      categorySet: 'Category 1,Category 2,Cable Trays',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.projectParameterInfo = mockProjectParameterInfo;

    // Act
    component.onCategoriesListSelectionChanged(mockEvent);

    // Assert
    expect(component.projectParameterInfo.categorySet).toEqual('Category 2,Cable Trays');
  });

  it('should update isProjectParameter when parameter type value changes', () => {
    // Arrange
    const mockValue = GlobalConstants.Shared;

    // Act
    component.onParameterTypeValueChanged({ value: mockValue });

    // Assert
    expect(component.isProjectParameter).toBe(true);
  });

  it('should reset the warning message and change dialog dimensions', () => {
    // Arrange
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');

    // Act
    component.onDismissClick();

    // Assert
    expect(component.warningMessage).toBe('');
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(645);
  });

  it('should reset the warning message and change dialog dimensions', () => {
    // Arrange
    const changeDialogDimensionsSpy = jest.spyOn(mockFacade, 'changeDialogDimensions');
    component.isProjectParameter = false;
    // Act
    component.onDismissClick();

    // Assert
    expect(component.warningMessage).toBe('');
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(620);
  });

  it('should save data when called', () => {
    // Arrange
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: 'Parameter Name',
      categorySet: 'Category 1,Category 2',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.projectParameterInfo = mockProjectParameterInfo;
    const addProjectParameterSpy = jest.spyOn(mockFacade, 'addProjectParameter');

    // Act
    component.saveData();

    // Assert
    expect(addProjectParameterSpy).toHaveBeenCalledWith(mockProjectParameterInfo);
  });

  it('should save data when called', () => {
    // Arrange
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: '',
      categorySet: 'Category 1,Category 2',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.projectParameterInfo = mockProjectParameterInfo;

    // Act
    component.saveData();

    // Assert
    expect(component.warningMessage).toBe('Parameter Name is required');
  });

  it('should save data when called', () => {
    // Arrange
    const mockProjectParameterInfo: ProjectParameterInfo = {
      projectParameterName: 'Parameter Name',
      categorySet: '',
      parameterCategory: 'Text',
      parameterGroup: 'Group 1',
      grouping: 'Grouping 1',
      isShared: true,
    };
    component.isProjectParameter = false;
    component.projectParameterInfo = mockProjectParameterInfo;

    // Act
    component.saveData();

    // Assert
    expect(component.warningMessage).toBe('Please select categories');
  });

  it('should handle the storage event listener', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE,
      newValue: JSON.stringify({ response: 5, paramList: [] }),
      oldValue: null,
    });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE, {
      response: -2,
      paramList: [],
    });
    expect(component.alertStatus).toEqual(AlertStatus.Success);
    expect(component.warningMessage).toEqual(GlobalConstants.ADD_PROJECT_PARAMETER_SUCCESSFULLY);
  });

  it('should handle the storage event listener', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE,
      newValue: JSON.stringify({ response: 6, paramList: [] }),
      oldValue: null,
    });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE, {
      response: -2,
      paramList: [],
    });
    expect(component.alertStatus).toEqual(AlertStatus.Warning);
    expect(component.warningMessage).toEqual(GlobalConstants.ADD_PROJECT_PARAMETER_ERROR);
  });

  it('should handle the storage event listener', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE,
      newValue: JSON.stringify({ response: 7, paramList: [] }),
      oldValue: null,
    });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE, {
      response: -2,
      paramList: [],
    });
    expect(component.alertStatus).toEqual(AlertStatus.Success);
    expect(component.warningMessage).toEqual(GlobalConstants.ADD_SHARED_PARAMETER_SUCCESSFULLY);
  });

  it('should handle the storage event listener', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE,
      newValue: JSON.stringify({ response: 8, paramList: [] }),
      oldValue: null,
    });
    const updateLocalStorageSpy = jest.spyOn(mockFacade, 'updateLocalStorage');

    // Act
    component.storageEventListener(event);

    // Assert
    expect(updateLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ADD_PROJECT_PARAMETER_RESPONSE, {
      response: -2,
      paramList: [],
    });
    expect(component.alertStatus).toEqual(AlertStatus.Warning);
    expect(component.warningMessage).toEqual(GlobalConstants.ADD_SHARED_PARAMETER_ERROR);
  });
  
});

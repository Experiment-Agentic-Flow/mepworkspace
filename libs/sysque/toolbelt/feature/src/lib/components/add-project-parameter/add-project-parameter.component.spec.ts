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

describe('AddProjectParameterComponent', () => {
  let component: AddProjectParameterComponent;
  let fixture: ComponentFixture<AddProjectParameterComponent>;

  const mockProjectParametersData: ProjectParameterDataItems = {
    projectParameterDataItems: {
      discipline: ['Common', 'Structural', 'HVAC', 'Energy', 'Electrical', 'Piping', 'Infrastructure'],
      common: ['Text', 'Integer', 'Number', 'Length', 'Area', 'Volume'],
      structural: ['Force', 'Linear Force', 'Area Force', 'Moment', 'Stress', 'Unit Weight'],
      HVAC: ['Density', 'Friction', 'Power', 'Power Density', 'Pressure', 'Temperature', 'Velocity'],
      energy: ['Energy', 'Coefficient of Heat Transfer', 'Thermal Resistance', 'Thermal Mass', 'Thermal Conductivity'],
      Electrical: [
        'Current',
        'Electrical Potential',
        'Frequency',
        'Illuminance',
        'Luminous Flux',
        'Power',
        'Apparent Power',
      ],
      Piping: ['Density', 'Flow', 'Friction', 'Pressure', 'Temperature'],
      Infrastructure: ['Stationing'],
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
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddProjectParameterComponent],
      providers: [{ provide: PROJECT_DATA_FACADE_TOKEN, useValue: mockFacade }],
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

    const mockDisciplines = ['Discipline 1', 'Discipline 2'];
    const mockParameterGroups = ['Group 1', 'Group 2'];
    const mockGroupings = ['Grouping 1', 'Grouping 2'];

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
  });

  it('should return the correct parameter categories for different disciplines', () => {
    // Arrange
    const disciplines = ['Structural', 'HVAC', 'Energy', 'Electrical', 'Piping', 'Infrastructure'];
    const expectedCategories = [
      mockProjectParametersData.projectParameterDataItems.structural,
      mockProjectParametersData.projectParameterDataItems.HVAC,
      mockProjectParametersData.projectParameterDataItems.energy,
      mockProjectParametersData.projectParameterDataItems.Electrical,
      mockProjectParametersData.projectParameterDataItems.Piping,
      mockProjectParametersData.projectParameterDataItems.Infrastructure,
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
    const consoleSpy = jest.spyOn(console, 'log');

    // Act
    component.onParameterNameValueChange(parameterName);

    // Assert
    expect(consoleSpy).toHaveBeenCalledWith(parameterName);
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
    expect(consoleSpy).toHaveBeenCalledWith(parameterCategory);
  });

  it('should log the selected parameter group', () => {
    // Arrange
    const parameterGroup = 'Group 1';
    const consoleSpy = jest.spyOn(console, 'log');

    // Act
    component.onParameterGroupValueChanged({ value: parameterGroup });

    // Assert
    expect(consoleSpy).toHaveBeenCalledWith(parameterGroup);
  });

  it('should log the selected grouping', () => {
    // Arrange
    const grouping = 'Grouping 1';
    const consoleSpy = jest.spyOn(console, 'log');

    // Act
    component.onGroupingValueChanged({ value: grouping });

    // Assert
    expect(consoleSpy).toHaveBeenCalledWith(grouping);
  });

  it('should handle the selection change event of the categories list', () => {
    // Arrange
    const addedItems = [];
    const removedItems = [];
    const mockEvent = {
      addedItems,
      removedItems,
    };
    const consoleSpy = jest.spyOn(console, 'log');
    const selection = 'Selection 1';
    // Act
    component.onCategoriesListSelectionChanged(mockEvent);

    // Assert
    expect(consoleSpy).toHaveBeenCalledWith(undefined);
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
    expect(changeDialogDimensionsSpy).toHaveBeenCalledWith(615);
  });
});

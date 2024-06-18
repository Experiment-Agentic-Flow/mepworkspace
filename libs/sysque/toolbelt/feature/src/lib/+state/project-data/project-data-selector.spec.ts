/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  selectAddProjectParameterData,
  selectBuiltInProjectParameter,
  selectDefinitionGroupProjectParameter,
  selectParamCategories,
  selectProjectDataState,
} from './project-data-selector';
import { ProjectDataState } from './project-data-reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { ParamCategory } from '../../models/add-project-parameter-category';
import { ProjectParameterDataItems } from '../../models/add-project-parameter-items';
import { ProjectDataParamInfo } from '../../models/add-project-data-params-info';

describe('selectProjectDataState', () => {
  let store: MockStore<ProjectDataState>;
  let state: ProjectDataState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockStore({
          initialState: {},
        }),
      ],
    });
    store = TestBed.inject(MockStore);
    store.select((state: any) => state).subscribe((s) => (state = s));
  });

  it('should return the project data state', () => {
    const selectedState = selectProjectDataState.projector(state);

    expect(selectedState).toEqual(state);
  });

  it('should select the param categories from the project data state', () => {
    const item: ParamCategory[] = [
      { isChecked: false, name: 'Category 1' },
      { isChecked: false, name: 'Category 2' },
      { isChecked: false, name: 'Category 3' },
    ];

    const initialState: ProjectDataState = {
      paramCategory: item,
      initialData: null,
      builtInGroupDataPramsInfo: null,
      definitionGroupPramsInfo: null,
    };

    const selectedCategories = selectParamCategories.projector(initialState);

    expect(selectedCategories).toEqual(item);
  });

  it('should select the add project parameter data from the project data state', () => {
    const mockProjectParametersData: ProjectParameterDataItems = {
      projectParameterDataItems: {
        discipline: ['Common', 'Infrastructure'],
        common: ['Text', 'Integer'],
        structural: ['Force', 'Linear Force'],
        hvac: ['Density', 'Friction'],
        energy: ['Energy', 'Thermal Conductivity'],
        electrical: ['Current', 'Electrical Potential'],
        piping: ['Density', 'Flow', 'Friction', 'Pressure', 'Temperature'],
        infrastructure: ['Stationing'],
      },
    };
    const initialState: ProjectDataState = {
      paramCategory: [],
      initialData: [mockProjectParametersData],
      builtInGroupDataPramsInfo: null,
      definitionGroupPramsInfo: null,
    };

    const selectedData = selectAddProjectParameterData.projector(initialState);

    expect(selectedData).toEqual(initialState.initialData);
  });

  it('should select the built-in project parameter from the project data state', () => {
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

    const initialState: ProjectDataState = {
      paramCategory: [],
      initialData: null,
      builtInGroupDataPramsInfo: builtinParam,
      definitionGroupPramsInfo: null,
    };

    const selectedBuiltInProjectParameter = selectBuiltInProjectParameter.projector(initialState);

    expect(selectedBuiltInProjectParameter).toEqual(builtinParam);
  });

  it('should select the definition group project parameter from the project data state', () => {
    const definitionGroupParams: ProjectDataParamInfo[] = [
      {
        paramKey: '',
        paramValue: 'Parameter 1',
      },
      {
        paramKey: '',
        paramValue: 'Parameter 2',
      },
      {
        paramKey: '',
        paramValue: 'Parameter 3',
      },
    ];

    const initialState: ProjectDataState = {
      paramCategory: [],
      initialData: null,
      builtInGroupDataPramsInfo: null,
      definitionGroupPramsInfo: definitionGroupParams,
    };

    const selectedDefinitionGroupProjectParameter = selectDefinitionGroupProjectParameter.projector(initialState);

    expect(selectedDefinitionGroupProjectParameter).toEqual(definitionGroupParams);
  });
});

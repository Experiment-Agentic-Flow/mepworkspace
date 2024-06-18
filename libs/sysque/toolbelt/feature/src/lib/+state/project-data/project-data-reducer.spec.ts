/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ProjectDataReducer, initialProjectDataState, ProjectDataState } from './project-data-reducer';
import {
  GetParamCategorySuccess,
  InitializeAddProjectParametersSuccess,
  GetBuiltInGroupParametersSuccess,
  GetDefinitionGroupParametersSuccess,
} from './project-data-action';
import { ParamCategory } from '../../models/add-project-parameter-category';
import { ProjectParameterDataItems } from '@hcworkspace/sysque/toolbelt/feature';
import { ProjectDataParamInfo } from '../../models/add-project-data-params-info';

describe('ProjectDataReducer', () => {
  let state: ProjectDataState;
  beforeEach(() => {
    state = initialProjectDataState;
  });

  it('should return the initial state', () => {
    const action = {} as any;
    const state = ProjectDataReducer(undefined, action);

    expect(state).toBe(initialProjectDataState);
  });

  it('should handle GetParamCategorySuccess', () => {
    const paramCategory: ParamCategory[] = [{ isChecked: false, name: '' }];
    const action = GetParamCategorySuccess({ paramCategory });
    const state = ProjectDataReducer(initialProjectDataState, action);

    expect(state.paramCategory).toEqual(paramCategory);
  });

  it('should handle InitializeAddProjectParametersSuccess', () => {
    const initialData: ProjectParameterDataItems[] = [];
    const action = InitializeAddProjectParametersSuccess({ initialProjectParameterDataItems: initialData });
    const state = ProjectDataReducer(initialProjectDataState, action);

    expect(state.initialData).toEqual(initialData);
  });

  it('should handle GetBuiltInGroupParametersSuccess', () => {
    const builtInGroupDataPramsInfo: ProjectDataParamInfo[] = [];
    const action = GetBuiltInGroupParametersSuccess({ projectDataParamInfo: builtInGroupDataPramsInfo });
    const state = ProjectDataReducer(initialProjectDataState, action);

    expect(state.builtInGroupDataPramsInfo).toEqual(builtInGroupDataPramsInfo);
  });

  it('should handle GetDefinitionGroupParametersSuccess', () => {
    const definitionGroupPramsInfo: ProjectDataParamInfo[] = [];
    const action = GetDefinitionGroupParametersSuccess({ projectDataParamInfo: definitionGroupPramsInfo });
    const state = ProjectDataReducer(initialProjectDataState, action);

    expect(state.definitionGroupPramsInfo).toEqual(definitionGroupPramsInfo);
  });
});

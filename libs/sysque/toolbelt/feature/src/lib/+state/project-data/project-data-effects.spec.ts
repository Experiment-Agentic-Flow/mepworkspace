/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';

import { ProjectDataEffects } from './project-data-effects';
import {
  GetParamCategory,
  GetParamCategorySuccess,
  InitializeAddProjectParameters,
  InitializeAddProjectParametersSuccess,
  GetBuiltInGroupParameters,
  GetBuiltInGroupParametersSuccess,
  GetDefinitionGroupParameters,
  GetDefinitionGroupParametersSuccess,
} from './project-data-action';
import { ProjectDataService } from '../../../../../utils/src/lib/sysque-backend/project-data-service';
import { ParamCategory } from '../../models/add-project-parameter-category';
import { initialProjectDataState } from './project-data-reducer';
import { ProjectDataParamInfo } from '../../models/add-project-data-params-info';
import { provideMockStore } from '@ngrx/store/testing';
import { ProjectParameterDataItems } from '../../../../../../toolbelt/feature/src/lib/models/add-project-parameter-items';

describe('ProjectDataEffects', () => {
  let actions$: Observable<any>;
  let effects: ProjectDataEffects;
  const paramCategory = <ParamCategory[]>[{ isChecked: false, name: 'test' }];
  const projectService = <ProjectDataService>{};
  projectService.GetBuiltInGroupParameters = jest.fn(() =>
    of([{ paramKey: '', paramValue: 'text1' }] as ProjectDataParamInfo[])
  );
  projectService.GetDefinitionGroupParameters = jest.fn(() =>
    of([{ paramKey: '', paramValue: 'text2' }] as ProjectDataParamInfo[])
  );
  projectService.getParamCategory = jest.fn(() => of([{ isChecked: false, name: 'test' }] as ParamCategory[]));
  projectService.InitializeAddProjectParametersFromJson = jest.fn(() => of([{}] as ProjectParameterDataItems[]));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectDataEffects,
        provideMockActions(() => actions$),
        {
          provide: ProjectDataService,
          useValue: projectService,
        },
        provideMockStore({ initialState: initialProjectDataState }),
      ],
    });

    effects = TestBed.inject(ProjectDataEffects);
  });
  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should return GetParamCategorySuccess action with paramCategory data', () => {
    const paramCategoryData: ParamCategory[] = [{ isChecked: false, name: 'test' }];
    const expectedAction = GetParamCategorySuccess({ paramCategory: paramCategoryData });

    projectService.getParamCategory = jest.fn(() => of(paramCategoryData));

    actions$ = of(GetParamCategory);

    effects.getParamCategory$.subscribe((result) => {
      expect(result).toEqual(expectedAction);
    });
  });

  it('should dispatch InitializeAddProjectParametersSuccess action with initialProjectParameterDataItems data', () => {
    const initialProjectParameterDataItems: ProjectParameterDataItems[] = [];
    const action = InitializeAddProjectParameters();
    const expectedAction = InitializeAddProjectParametersSuccess({ initialProjectParameterDataItems });

    projectService.InitializeAddProjectParametersFromJson = jest.fn(() => of(initialProjectParameterDataItems));

    actions$ = of(action);

    effects.initializeAddProjectParameters$.subscribe((result) => {
      expect(result).toEqual(expectedAction);
    });
  });

  it('should dispatch GetBuiltInGroupParametersSuccess action with projectDataParamInfo data', () => {
    const projectDataParamInfo: ProjectDataParamInfo[] = [{ paramKey: '', paramValue: 'text1' }];
    const action = GetBuiltInGroupParameters();
    const expectedAction = GetBuiltInGroupParametersSuccess({ projectDataParamInfo });

    projectService.GetBuiltInGroupParameters = jest.fn(() => of(projectDataParamInfo));

    actions$ = of(action);

    effects.getBuiltInGroupParameters$.subscribe((result) => {
      expect(result).toEqual(expectedAction);
    });
  });

  it('should dispatch GetDefinitionGroupParametersSuccess action with projectDataParamInfo data', () => {
    const projectDataParamInfo: ProjectDataParamInfo[] = [{ paramKey: '', paramValue: 'text' }];
    const action = GetDefinitionGroupParameters();
    const expectedAction = GetDefinitionGroupParametersSuccess({ projectDataParamInfo });

    projectService.GetDefinitionGroupParameters = jest.fn(() => of(projectDataParamInfo));

    actions$ = of(action);

    effects.getDefinitionGroupParameters$.subscribe((result) => {
      expect(result).toEqual(expectedAction);
    });
  });
});

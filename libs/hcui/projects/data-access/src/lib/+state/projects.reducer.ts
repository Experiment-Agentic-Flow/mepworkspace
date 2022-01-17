import { initialState, ProjectsActions, ProjectsState, reducer as sharedProjectsReducer } from '@hcworkspace/shared/projects/data-access';
import { ProjectStatus } from '@hcworkspace/shared/projects/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as HcuiProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface HcuiProjectsState extends ProjectsState {
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: HcuiProjectsState;
}

export const HcuiInitialState: HcuiProjectsState = {
  ...initialState,
};

const projectsReducer = createReducer(
  HcuiInitialState,
  on(
    ProjectsActions.createProjectSuccess,
    HcuiProjectsActions.createProjectFromEstimateCreationSuccess,
    (state, action) => ({
      ...state,
      projects: [...(state.projects ?? []), action.payload],
      projectStatus: ProjectStatus.CreateProjectSuccess,
      selectedProjectId: action.payload.id,
    })
  ),
);

export function reducer(state: HcuiProjectsState | undefined, action: Action) {
  const baseProjectsState = sharedProjectsReducer(state, action);

  return projectsReducer(baseProjectsState, action);
}

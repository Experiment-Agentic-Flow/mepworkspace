import { SelectedProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';
import {
  initialState as sharedProjectsInitialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as DesktopProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SharedProjectsDesktopUiProjectsState extends ProjectsState {
  selectedProjectEvent: SelectedProject;
};

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SharedProjectsDesktopUiProjectsState;
};

export const initialState: SharedProjectsDesktopUiProjectsState = {
  ...sharedProjectsInitialState,
  selectedProjectEvent: undefined
};

const projectsReducer = createReducer(
  initialState,
  on(DesktopProjectsActions.setSelectedProjectEvent, (state, action) => ({
    ...state,
    selectedProjectEvent: action.selectedProjectEvent
  }))
);

export const reducer = (state: SharedProjectsDesktopUiProjectsState | undefined, action: Action) => {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const SharedProjectsDesktopUiProjectState = {
    ...baseProjectsState, 
    selectedProjectEvent: state.selectedProjectEvent
  };
  console.log('projects reducer');
  console.log('ui state', state);
  console.log('reducer action', action);
  return projectsReducer(SharedProjectsDesktopUiProjectState, action);
};

import { createReducer, on, Action } from '@ngrx/store';

import * as ProjectActions from './project.actions';
import { Project, IViewComponentDictionary, ViewComponent, Connection } from '../models/project.models';

export const PROJECT_FEATURE_KEY = 'project';

export interface ProjectState{
  projectId?: string| undefined; //ProjectId
  loaded: boolean; // has the Supply list been loaded
  refreshed: boolean; // has the Supply list been refreshed
  error?: string | null; // last known error (if any)
  project?: Project;
  createdProjectId?: string | undefined;
}

export interface ProjectPartialState {
  readonly [PROJECT_FEATURE_KEY]: ProjectState;
}

export const initialProjectState: ProjectState = {
  // set initial required properties
  loaded: false,
  refreshed: false
};

const reducer = createReducer(
  initialProjectState,
  on(ProjectActions.initPage, (state) => ({...state, loaded: false, error: null})),
  on(ProjectActions.initializeProject,(state) => ({...state, loaded: false, error: null})),
  on(ProjectActions.initializeProjectSuccess,(state, {projectId, project}) =>({...state, 
                                                                    loaded: true, 
                                                                    projectId: projectId,                                                                
                                                                    project: project})),
  on(ProjectActions.initializeProjectFailure, (state, {error}) => ({...state, error: error, loaded: true})),
  on(ProjectActions.deleteComponentSuccess, (state, {projectId, componentId}) => {
    
    let components: IViewComponentDictionary = {};
    if (state.project != null){
      Object.entries(state.project.Components).forEach(([key, value]) => {
        if (key != componentId){
          components[key] = value as ViewComponent;
        }
      });
    }
    return ({...state,
          project: {
            ...state.project,
            Components: components
          }
        });
  }),
  on(ProjectActions.createProjectSuccess, (state, { projectId }) => ({
    ...state,
    createdProjectId: projectId
  }))
);

export function projectReducer(state: ProjectState | undefined, action: Action) {
  return reducer(state, action);
}
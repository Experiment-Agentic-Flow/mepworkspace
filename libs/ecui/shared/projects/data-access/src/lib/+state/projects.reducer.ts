import { ProjectsAction, ProjectsActionTypes } from './projects.actions';
import { ProjectsState } from './projects-state.interface';

export const ECUI_PROJECTS_FEATURE_KEY = 'ecui-projects';

export const initialProjectsState: ProjectsState = {
  list: [],
  loaded: false,
  projectType: [],
  projectDetails: undefined,
  createdProject: undefined,
};

export function projectsReducer(state: ProjectsState = initialProjectsState, action: ProjectsAction): ProjectsState {
  switch (action.type) {
    case ProjectsActionTypes.ProjectsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
      };
      break;
    }
    case ProjectsActionTypes.ProjectTypesLoaded: {
      state = {
        ...state,
        projectType: action.payload,
        loaded: true,
      };
      break;
    }
    case ProjectsActionTypes.ConnectLicensesLoaded: {
      state = {
        ...state,
        connectLicenses: action.payload,
        loaded: true,
      };
      break;
    }
    case ProjectsActionTypes.ProjectCreated: {
      state = {
        ...state,
        createdProject: action.payload,
        list: [...state.list, action.payload],
      };
      break;
    }
    case ProjectsActionTypes.GotProjectDetails: {
      state = {
        ...state,
        projectDetails: action.payload,
        loaded: true,
      };
      break;
    }

    case ProjectsActionTypes.GetProjectDetailsError: {
      state = {
        ...state,
        projectDetailsError: action.payload,
      };
      break;
    }

    case ProjectsActionTypes.ProjectUpdated: {
      state = {
        ...state,
        projectUpdated: action.payload,
        // This adds updated to the list!
        //list: [...state.list, action.payload]
      };
      // Update in the list
      const index = state.list.findIndex((it) => it.id === action.payload.id);
      state.list[index] = action.payload;
      break;
    }
    case ProjectsActionTypes.ProjectUpdateError: {
      state = {
        ...state,
        projectUpdateError: action.payload,
      };
      break;
    }
    case ProjectsActionTypes.ClearProject: {
      state = {
        ...initialProjectsState,
      };
      break;
    }
    case ProjectsActionTypes.CreateProjectError: {
      state = {
        ...state,
        createProjectError: action.payload,
      };
      break;
    }
  }
  return state;
}

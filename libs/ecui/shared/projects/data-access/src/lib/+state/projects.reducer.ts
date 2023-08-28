import { ProjectsAction, ProjectsActionTypes } from './projects.actions';
import { ProjectDto } from '../models/dto/project';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ProjectDetails } from '../models/dto/project-details';
import { ProjectItemDto } from '../models/dto/project-item';
import { FolderItems } from '../models/dto/folder-items';
import { ConnectFolderItem } from '../models/dto/connect-folder-item';

export const ECUI_PROJECTS_FEATURE_KEY = 'ecui-projects';

/**
 * Interface for the 'Projects' data used in
 *  - ProjectsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface ProjectsState {
  list: ProjectDto[]; // list of Projects; analogous to a sql normalized table
  selectedId?: string | number; // which Projects record has been selected
  loaded: boolean; // has the Projects list been loaded
  error?: any; // last none error (if any)
  projectType?: ProjectTypeDto[];
  createdProject?: ProjectDto;
  projectDetails: ProjectDetails;
  folderItems: FolderItems;
  getUpdatedItem: ProjectItemDto;
  projectUpdateError?: any;
  projectUpdated?: ProjectDto;
  createProjectError?: any;
  projectDetailsError?: any;
  connectLicenses?: any[];
}

export interface ProjectsPartialState {
  readonly [ECUI_PROJECTS_FEATURE_KEY]: ProjectsState;
}

export const initialProjectsState: ProjectsState = {
  list: [],
  loaded: false,
  projectType: [],
  projectDetails: undefined,
  getUpdatedItem: undefined,
  folderItems: undefined,
  createdProject: undefined
};

export function projectsReducer(state: ProjectsState = initialProjectsState, action: ProjectsAction): ProjectsState {
  switch (action.type) {
    case ProjectsActionTypes.ProjectsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case ProjectsActionTypes.ProjectTypesLoaded: {
      state = {
        ...state,
        projectType: action.payload,
        loaded: true
      };
      break;
    }
    case ProjectsActionTypes.ConnectLicensesLoaded: {
      state = {
        ...state,
        connectLicenses: action.payload,
        loaded: true
      };
      break;
    }
    case ProjectsActionTypes.ProjectCreated: {
      state = {
        ...state,
        createdProject: action.payload,
        list: [...state.list, action.payload]
      };
      break;
    }
    case ProjectsActionTypes.GotProjectDetails: {
      state = {
        ...state,
        projectDetails: action.payload,
        loaded: true
      };
      break;
    }

    case ProjectsActionTypes.GetProjectDetailsError: {
      state = {
        ...state,
        projectDetailsError: action.payload
      }
      break;
    }

    case ProjectsActionTypes.GotFolderItems: {
      state = {
        ...state,
        folderItems: action.payload,
        loaded: true
      };
      break;
    }

    case ProjectsActionTypes.ItemDescriptionUpdated: {

      state = {
        ...state,
        getUpdatedItem: action.payload,
        loaded: true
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
      const index = state.list.findIndex(it => it.id === action.payload.id);
      state.list[index] = action.payload;
      break;
    }
    case ProjectsActionTypes.ProjectUpdateError: {
      state = {
        ...state,
        projectUpdateError: action.payload
      }
      break;
    }
    case ProjectsActionTypes.ClearProject: {
      state = {
        ...initialProjectsState
      };
      break;
    }
    case ProjectsActionTypes.CreateProjectError: {
      state = {
        ...state,
        createProjectError: action.payload
      }
      break;
    }
  }
  return state;
}

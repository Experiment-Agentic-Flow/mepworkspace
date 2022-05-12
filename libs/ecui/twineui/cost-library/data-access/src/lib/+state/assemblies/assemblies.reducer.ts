import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as AssembliesActions from './assemblies.actions';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Actions } from '@ngrx/effects';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  selectedId?: string | number; // which Assemblies record has been selected
  loaded: boolean; // has the Assemblies list been loaded
  error?: string | null | any ; // last none error (if any)
  assemblies: AssemblyDto[];
  assembliesByLibraryId: AssemblyDto[];
  createdAssembly: AssemblyDto;
  createAssemblyError: string;
  updatedAssembly: AssemblyDto;
  updatedAssemblyError?: any;
  deletedAssemblyId?: string;
  deletedAssemblyError?: any;
  uploadImage: string;
  deleteImage: boolean;
  downloadImage: ArrayBuffer;
  uploadImageError?: any,
  deleteImageError?: any,
  downloadImageError?: any,
  loadAssembliesError?: any
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialAssembliesState: AssembliesState = {
  // set initial required properties
  loaded: false,
  assemblies: [],
  assembliesByLibraryId: [],
  createdAssembly: undefined,
  createAssemblyError: undefined,
  updatedAssembly: undefined,
  deleteImage: undefined,
  downloadImage: undefined,
  uploadImage: undefined,
  error: undefined,
  loadAssembliesError: undefined,
  uploadImageError: undefined,
  deleteImageError: undefined,
  downloadImageError: undefined,
};

const assembliesReducer = createReducer(
  initialAssembliesState,
  on(AssembliesActions.loadAssemblies, state => ({ ...state, loaded: false, loadAssembliesError: null })),
  on(AssembliesActions.loadAssembliesSuccess, (state, action) => ({
    ...state,
    loaded: true,
    assemblies: action.payload
  })),
  on(AssembliesActions.loadAssembliesFailure, (state, action) => ({
    ...state,
    loaded: false,
    loadAssembliesError: action.error
  })),
  on(AssembliesActions.loadAssembliesByLibraryId, state => ({ ...state, loaded: false, error: undefined, loadAssembliesError: undefined })),
  on(AssembliesActions.loadAssembliesByLibraryIdSuccess, (state, action) => ({
    ...state,
    loaded: true,
    assembliesByLibraryId: action.payload
  })),
  on(AssembliesActions.loadAssembliesByLibraryIdFailure, (state, action) => ({
    ...state,
    loaded: false,
    error: action.error
  })),
  on(AssembliesActions.addAssembly, state => {
    return {
      ...state
    };
  }),
  on(AssembliesActions.addAssemblySuccess, (state, action) => {
    return {
      ...state,
      assemblies: [...state.assemblies, action.payload],
      createdAssembly: action.payload,
      updatedAssembly: action.payload
    };
  }),
  on(AssembliesActions.addAssemblyFailure, (state, action) => {
    return {
      ...state,
      createAssemblyError: action.error.error
    };
  }),
  on(AssembliesActions.updateAssemblySuccess, (state, action) => {
    return {
      ...state,
      assemblies: [...state.assemblies, action.payload],
      updatedAssembly: action.payload
    };
  }),
  on(AssembliesActions.updateAssemblyFailure, (state, action) => {
    return {
      ...state,
      updatedAssemblyError: action.error.error
    };
  }),
  on(AssembliesActions.clearAssembly, state => {
    return {
      ...initialAssembliesState
    }
  }),
  on(AssembliesActions.deleteAssemblySuccess, (state, action) => {
    return {
      ...state,
      assemblies: state.assemblies.filter(a => a.id !== action.payload),
      deletedAssemblyId: action.payload
    }
  }),
  on(AssembliesActions.deleteAssemblyFailure, (state, action) => {
    return {
      ...state,
      deletedAssemblyError: action.error.error
    };
  }),
  on(AssembliesActions.clearDeletedAssembly, state => {
    return {
      ...state,
      deletedAssemblyId: undefined
    }
  }),
  on(AssembliesActions.uploadImage, state => {
    return {
      ...state,
    }
  }),
  on(AssembliesActions.uploadImageSuccess, (state, action) => {
    return {
      ...state,
      uploadImage: action.payload
    }
  }),
  on(AssembliesActions.uploadImageFailure, (state, action) => {
    return {
      ...state,
      uploadImageError: action.error
    };
  }),
  on(AssembliesActions.deleteImage, state => {
    return {
      ...state,
    }
  }),
  on(AssembliesActions.deleteImageSuccess, (state, action) => {
    return {
      ...state,
      deleteImage: action.payload
    }
  }),
  on(AssembliesActions.deleteImageFailure, (state, action) => {
    return {
      ...state,
      deleteImageError: action.error
    };
  }),
  on(AssembliesActions.downloadImage, state => {
    return {
      ...state,
    }
  }),
  on(AssembliesActions.downloadImageSuccess, (state, action) => {
    return {
      ...state,
      downloadImage: action.payload
    }
  }),
  on(AssembliesActions.downloadImageFailure, (state, action) => {
    return {
      ...state,
      downloadImageError: action.error
      
    }
  }),
  on(AssembliesActions.clearAssemblyError, state => {
    return {
      ...state,
      error: undefined,
      loadAssembliesError: undefined,
      uploadImageError: undefined,
      deleteImageError: undefined,
      downloadImageError: undefined,
    }
  }),
);

export function reducer(state: AssembliesState | undefined, action: Action) {
  return assembliesReducer(state, action);
}

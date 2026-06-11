import { IWorkPackage, PaginationMetadata } from '@hcworkspace/fabui/work-packages/models';
import { createReducer, on } from '@ngrx/store';
import * as WorkPackagesActions from './work-packages.actions';

export const WORK_PACKAGES_FEATURE_KEY = 'fabuiWorkPackages';

export interface WorkPackagesState {
  workPackages: IWorkPackage[];
  loading: boolean;
  error: string | null;
  createSuccess: IWorkPackage | null;
  updateSuccess: IWorkPackage | null;
  deleteSuccess: string | null;
  pagination: PaginationMetadata;
}

export const initialState: WorkPackagesState = {
  workPackages: [],
  loading: false,
  error: null,
  createSuccess: null,
  updateSuccess: null,
  deleteSuccess: null,
  pagination: {},
};

export const workPackagesReducer = createReducer(
  initialState,

  // Get by project
  on(WorkPackagesActions.getWorkPackagesByProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(WorkPackagesActions.getWorkPackagesByProjectSuccess, (state, { workPackages, pagination }) => ({
    ...state,
    workPackages,
    pagination,
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.getWorkPackagesByProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Get all
  on(WorkPackagesActions.getAllWorkPackages, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(WorkPackagesActions.getAllWorkPackagesSuccess, (state, { workPackages, pagination }) => ({
    ...state,
    workPackages,
    pagination,
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.getAllWorkPackagesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Get by id
  on(WorkPackagesActions.getWorkPackage, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(WorkPackagesActions.getWorkPackageSuccess, (state, { workPackage }) => ({
    ...state,
    workPackages: state.workPackages.some((wp) => wp.id === workPackage.id)
      ? state.workPackages.map((wp) => (wp.id === workPackage.id ? workPackage : wp))
      : [...state.workPackages, workPackage],
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.getWorkPackageFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Creation defaults
  on(WorkPackagesActions.getCreationDefaults, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(WorkPackagesActions.getCreationDefaultsSuccess, (state) => ({
    ...state,
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.getCreationDefaultsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create
  on(WorkPackagesActions.createWorkPackage, (state) => ({
    ...state,
    loading: true,
    error: null,
    createSuccess: null,
  })),
  on(WorkPackagesActions.createWorkPackageSuccess, (state, { workPackage }) => ({
    ...state,
    workPackages: [...state.workPackages, workPackage],
    createSuccess: workPackage,
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.createWorkPackageFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Update
  on(WorkPackagesActions.updateWorkPackage, (state) => ({
    ...state,
    loading: true,
    error: null,
    updateSuccess: null,
  })),
  on(WorkPackagesActions.updateWorkPackageSuccess, (state, { workPackage }) => ({
    ...state,
    workPackages: state.workPackages.map((wp) => (wp.id === workPackage.id ? workPackage : wp)),
    updateSuccess: workPackage,
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.updateWorkPackageFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete
  on(WorkPackagesActions.deleteWorkPackage, (state) => ({
    ...state,
    loading: true,
    error: null,
    deleteSuccess: null,
  })),
  on(WorkPackagesActions.deleteWorkPackageSuccess, (state, { id }) => ({
    ...state,
    workPackages: state.workPackages.filter((wp) => wp.id !== id),
    deleteSuccess: id,
    loading: false,
    error: null,
  })),
  on(WorkPackagesActions.deleteWorkPackageFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Lifecycle
  on(WorkPackagesActions.resetWorkPackageMutationState, (state) => ({
    ...state,
    createSuccess: null,
    updateSuccess: null,
    deleteSuccess: null,
    error: null,
  }))
);






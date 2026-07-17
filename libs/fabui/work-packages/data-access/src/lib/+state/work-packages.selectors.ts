import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WORK_PACKAGES_FEATURE_KEY, WorkPackagesState } from './work-packages.reducer';

const getWorkPackagesState = createFeatureSelector<WorkPackagesState>(WORK_PACKAGES_FEATURE_KEY);

const getWorkPackages = createSelector(getWorkPackagesState, (state) => state.workPackages);
const getLoading = createSelector(getWorkPackagesState, (state) => state.loading);
const getError = createSelector(getWorkPackagesState, (state) => state.error);
const getCreateSuccess = createSelector(getWorkPackagesState, (state) => state.createSuccess);
const getUpdateSuccess = createSelector(getWorkPackagesState, (state) => state.updateSuccess);
const getDeleteSuccess = createSelector(getWorkPackagesState, (state) => state.deleteSuccess);
const getPagination = createSelector(getWorkPackagesState, (state) => state.pagination);

const selectWorkPackageById = (id: string) =>
  createSelector(getWorkPackages, (workPackages) => workPackages.find((wp) => wp.id === id));

const selectLastUsedPrefixForProject = (projectId: string) =>
  createSelector(getWorkPackages, (workPackages) => {
    const forProject = workPackages.filter((wp) => wp.project.id === projectId);
    return forProject.length > 0 ? forProject[forProject.length - 1].prefix : '';
  });

const selectTotalWorkPackagesForProject = (projectId: string) =>
  createSelector(getWorkPackages, (workPackages) => workPackages.filter((wp) => wp.project.id === projectId).length);

const selectCompletedWorkPackagesForProject = (projectId: string) =>
  createSelector(
    getWorkPackages,
    (workPackages) => workPackages.filter((wp) => wp.project.id === projectId && wp.status === 'complete').length
  );

const selectInProgressWorkPackagesForProject = (projectId: string) =>
  createSelector(
    getWorkPackages,
    (workPackages) => workPackages.filter((wp) => wp.project.id === projectId && wp.status === 'in-progress').length
  );

export const workPackagesQuery = {
  getWorkPackages,
  getLoading,
  getError,
  getCreateSuccess,
  getUpdateSuccess,
  getDeleteSuccess,
  getPagination,
  selectWorkPackageById,
  selectLastUsedPrefixForProject,
  selectTotalWorkPackagesForProject,
  selectCompletedWorkPackagesForProject,
  selectInProgressWorkPackagesForProject,
};

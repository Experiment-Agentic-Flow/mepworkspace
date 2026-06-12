import { describe, expect, it } from '@jest/globals';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesState } from './work-packages.reducer';
import { workPackagesQuery } from './work-packages.selectors';

const createWorkPackage = (overrides: Partial<IWorkPackage> = {}): IWorkPackage => ({
  id: 'wp-1',
  prefix: 'MEP',
  number: 100,
  name: 'MEP-100',
  project: { id: 'project-001', name: 'Mercury Tower', color: '#1f77b4' },
  description: 'Test package',
  status: 'Draft',
  workshop: null,
  dueDate: null,
  vdcDueDate: null,
  fabricationStartDate: null,
  tags: [],
  createdAt: '2026-04-01T00:00:00.000Z',
  updatedAt: '2026-04-01T00:00:00.000Z',
  ...overrides,
});

describe('workPackagesQuery', () => {
  const state: WorkPackagesState = {
    workPackages: [
      createWorkPackage({ id: 'wp-1', prefix: 'MEP', status: 'Complete' }),
      createWorkPackage({ id: 'wp-2', prefix: 'MEP', status: 'In Progress', number: 101, name: 'MEP-101' }),
      createWorkPackage({
        id: 'wp-3',
        prefix: 'ELEC',
        project: { id: 'project-002', name: 'Atlas Hospital', color: '#2ca02c' },
        status: 'Draft',
      }),
    ],
    loading: true,
    error: 'boom',
    createSuccess: createWorkPackage({ id: 'wp-create' }),
    updateSuccess: createWorkPackage({ id: 'wp-update' }),
    deleteSuccess: 'wp-delete',
    pagination: { pageIndex: 0, pageSize: 10, totalItems: 3, totalPages: 1 },
  };

  it('should select workPackages list', () => {
    expect(workPackagesQuery.getWorkPackages.projector(state)).toHaveLength(3);
  });

  it('should select loading and error state', () => {
    expect(workPackagesQuery.getLoading.projector(state)).toBe(true);
    expect(workPackagesQuery.getError.projector(state)).toBe('boom');
  });

  it('should select mutation success values', () => {
    expect(workPackagesQuery.getCreateSuccess.projector(state)?.id).toBe('wp-create');
    expect(workPackagesQuery.getUpdateSuccess.projector(state)?.id).toBe('wp-update');
    expect(workPackagesQuery.getDeleteSuccess.projector(state)).toBe('wp-delete');
  });

  it('should select pagination', () => {
    expect(workPackagesQuery.getPagination.projector(state)).toEqual({
      pageIndex: 0,
      pageSize: 10,
      totalItems: 3,
      totalPages: 1,
    });
  });

  it('should select work package by id', () => {
    const selector = workPackagesQuery.selectWorkPackageById('wp-2');
    expect(selector.projector(state.workPackages)?.id).toBe('wp-2');
  });

  it('should select last used prefix for project', () => {
    const selector = workPackagesQuery.selectLastUsedPrefixForProject('project-001');
    expect(selector.projector(state.workPackages)).toBe('MEP');
  });

  it('should return empty prefix when no project matches', () => {
    const selector = workPackagesQuery.selectLastUsedPrefixForProject('missing');
    expect(selector.projector(state.workPackages)).toBe('');
  });

  it('should select project stats counts', () => {
    const totalSelector = workPackagesQuery.selectTotalWorkPackagesForProject('project-001');
    const completedSelector = workPackagesQuery.selectCompletedWorkPackagesForProject('project-001');
    const progressSelector = workPackagesQuery.selectInProgressWorkPackagesForProject('project-001');

    expect(totalSelector.projector(state.workPackages)).toBe(2);
    expect(completedSelector.projector(state.workPackages)).toBe(1);
    expect(progressSelector.projector(state.workPackages)).toBe(1);
  });
});

import { describe, expect, it } from '@jest/globals';
import * as WorkPackagesActions from './work-packages.actions';

describe('work-packages.actions', () => {
  it('should create getWorkPackagesByProject action with payload', () => {
    const request = { pagination: { pageNumber: 1, pageSize: 10 } };
    const action = WorkPackagesActions.getWorkPackagesByProject({ projectId: 'project-001', request });

    expect(action.type).toBe('[FabWorkPackages] Get Work Packages By Project');
    expect(action.projectId).toBe('project-001');
    expect(action.request).toEqual(request);
  });

  it('should create createWorkPackageSuccess action with payload', () => {
    const workPackage = { id: 'wp-1' } as any;
    const action = WorkPackagesActions.createWorkPackageSuccess({ workPackage });

    expect(action.type).toBe('[FabWorkPackages] Create Work Package Success');
    expect(action.workPackage).toEqual(workPackage);
  });

  it('should create resetWorkPackageMutationState action', () => {
    const action = WorkPackagesActions.resetWorkPackageMutationState();
    expect(action.type).toBe('[FabWorkPackages] Reset Work Package Mutation State');
  });
});

import * as ProjectsActions from './projects.actions';
import {
  Paginated,
  PresetList,
  ProcurementProject,
  PurchaseList,
} from '@hcworkspace/sxmobile/projects/model';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';
import { CreateRequisitionRequest } from "@hcworkspace/sxmobile/requisitions/model";

describe('Projects Actions', () => {
  const mockRequisitionPayload: CreateRequisitionRequest = {
    projectId: '1',
    requisitionName: 'test requisition name',
    items: MOCK_PURCHASE_LIST_ITEMS,
    needByDate: new Date().toISOString(),
    comment: 'test comment',
  };

  it('should return loadProjects action', () => {
    expect(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }).type).toBe('[Projects] Load Projects');
  });

  it('should return loadProjectsSuccess action', () => {
    expect(ProjectsActions.loadProjectsSuccess({ projects: { items: [] } as Paginated<ProcurementProject> }).type).toBe(
      '[Projects] Load Projects Success'
    );
  });

  it('should return loadProjectsFailure action', () => {
    expect(ProjectsActions.loadProjectsFailure({ errorMessage: 'failed' }).type).toBe(
      '[Projects] Load Projects Failure'
    );
  });

  it('should return loadPresetLists action', () => {
    expect(ProjectsActions.loadPresetLists({ pageNumber: 1, pageSize: 1 }).type).toBe('[Projects] Load Preset Lists');
  });

  it('should return loadPresetListsSuccess action', () => {
    expect(ProjectsActions.loadPresetListsSuccess({ presetLists: { items: [] } as Paginated<PresetList> }).type).toBe(
      '[Projects] Load Preset Lists Success'
    );
  });

  it('should return loadPresetListsFailure action', () => {
    expect(ProjectsActions.loadPresetListsFailure({ errorMessage: 'failed' }).type).toBe(
      '[Projects] Load Preset Lists Failure'
    );
  });

  it('should return loadPurchaseLists action', () => {
    expect(ProjectsActions.loadPurchaseLists({ pageNumber: 1, pageSize: 1 }).type).toBe(
      '[Projects] Load Purchase Lists'
    );
  });

  it('should return loadPurchaseListsSuccess action', () => {
    expect(
      ProjectsActions.loadPurchaseListsSuccess({ purchaseLists: { items: [] } as Paginated<PurchaseList> }).type
    ).toBe('[Projects] Load Purchase Lists Success');
  });

  it('should return loadPurchaseListsFailure action', () => {
    expect(ProjectsActions.loadPurchaseListsFailure({ errorMessage: 'failed' }).type).toBe(
      '[Projects] Load Purchase Lists Failure'
    );
  });

  it('should return refreshPresetLists action', () => {
    expect(ProjectsActions.refreshPresetLists().type).toBe('[Projects] Refresh Preset Lists');
  });

  it('should return refreshPurchaseLists action', () => {
    expect(ProjectsActions.refreshPurchaseLists().type).toBe('[Projects] Refresh Purchase Lists');
  });

  it('should return setProjectsBreadcrumbs action', () => {
    expect(ProjectsActions.setProjectsBreadcrumbs({ projectBreadcrumbs: [] }).type).toBe(
      '[Projects] Set Projects BreadCrumbs'
    );
  });

  it('should return addNewBreadcrumb action', () => {
    expect(ProjectsActions.addNewBreadcrumb({ projectBreadcrumb: { path: '/projects', name: 'projects' } }).type).toBe(
      '[Projects] Add New Breadcrumb'
    );
  });

  it('should return projectsBreadcrumbsChanged action', () => {
    expect(ProjectsActions.projectsBreadcrumbsChanged({ index: 1 }).type).toBe(
      '[Projects] Projects Breadcrumbs Changed'
    );
  });

  it('should return setSelectedProject action', () => {
    expect(ProjectsActions.setSelectedProject({ project: null }).type).toBe('[Projects] Set Selected Project');
  });

  it('should return setSelectedProduct action', () => {
    expect(ProjectsActions.setSelectedProduct({ product: MOCK_PURCHASE_LIST_ITEMS[0] }).type).toBe(
      '[Projects] Set Selected Product'
    );
  });

  it('should return submitQuickList action', () => {
    expect(ProjectsActions.submitQuickList({ requisitionPayload: mockRequisitionPayload }).type).toBe(
      '[Projects] Submit Quick List'
    );
  });
});

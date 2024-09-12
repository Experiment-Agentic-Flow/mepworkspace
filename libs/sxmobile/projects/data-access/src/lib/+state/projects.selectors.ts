import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { ProductItem } from "@hcworkspace/sxmobile/projects/model";

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<SxmobileProjectsState>(PROJECTS_FEATURE_KEY);
const getProjectBreadcrumbs = createSelector(
  getProjectsState,
  (state: SxmobileProjectsState) => state.projectBreadcrumbs
);

const getAllProjects = createSelector(getProjectsState, (state) => state.projects);
const getPresetLists = createSelector(getProjectsState, (state) => state.presetLists);
const getPresetListItems = createSelector(getPresetLists, (state) => state?.items);
const getPurchaseLists = createSelector(getProjectsState, (state) => state.purchaseLists);
const getPurchaseListItems = createSelector(getPurchaseLists, (state) => state?.items);
const getListProducts = createSelector(getProjectsState, (state) => state?.listProducts);
const getListProductsItems = createSelector(getListProducts, (state) => state?.items);
const getListProductsItemsCommodityCodes = createSelector(getListProductsItems, (state) => {
  return [...new Set(state?.map((item: ProductItem) => item.commodityName))].map(
    (commodityName: string, index: number) => ({
      id: index,
      active: false,
      text: commodityName,
    })
  );
});
const getListProductsTotalItems = createSelector(getListProducts, (state) => state?.totalItems);

const getPresetListsIndustries = createSelector(getProjectsState, (state) => state?.presetListsIndustries);
const getSelectedPresetListsIndustry = createSelector(getProjectsState, (state) => state?.selectedPresetListsIndustry);

const getAllProjectsItems = createSelector(getAllProjects, (state) => state?.items);
const getSelectedProject = createSelector(getProjectsState, (state) => state?.selectedProject);
const getSelectedList = createSelector(getProjectsState, (state) => state?.selectedList);
const getSelectedProduct = createSelector(getProjectsState, (state) => state?.selectedProduct);
const getQuickLists = createSelector(getProjectsState, (state) => state?.quickLists);
const getQuickListItemCount = createSelector(getProjectsState, (state) => {
  if (state.quickLists && state.selectedProject?.id) {
    return state.quickLists[state.selectedProject.id]?.items?.length || 0;
  }
  return 0;
});

export const projectsQuery = {
  getAllProjects,
  getAllProjectsItems,
  getProjectBreadcrumbs,
  getPresetLists,
  getPurchaseLists,
  getPresetListItems,
  getPurchaseListItems,
  getListProducts,
  getListProductsItems,
  getListProductsItemsCommodityCodes,
  getListProductsTotalItems,
  getSelectedProject,
  getSelectedList,
  getPresetListsIndustries,
  getSelectedPresetListsIndustry,
  getSelectedProduct,
  getQuickLists,
  getQuickListItemCount,
};

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { FacetsItem, Property } from "@hcworkspace/sxmobile/projects/model";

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
const getListProductsItemsLength = createSelector(getListProductsItems, (state) => state?.length);
const getListProductsFacets = createSelector(getListProducts, (state) => state?.facets);
const mapFacets = (facets: FacetsItem[], active: boolean = false) =>
  facets
    ?.filter((item: FacetsItem) => item.name)
    .map((item: FacetsItem, index: number) => ({
      ...item,
      id: index,
      active,
    }));
const getAppliedCommodityFilters = createSelector(getProjectsState, (state) => state?.commodityFilters);
const getListProductsCommodity = createSelector(getListProductsFacets, getAppliedCommodityFilters, (facets, filters) =>
  mapFacets(facets?.commodity)?.map((item) => ({
    ...item,
    active: filters.includes(item.value),
  }))
);
const getAppliedMaterialFilters = createSelector(getProjectsState, (state) => state?.materialFilters);
const getAppliedSizeFilters = createSelector(getProjectsState, (state) => state?.sizeFilters);
const getListProductsMaterial = createSelector(getListProductsFacets, (state) => mapFacets(state?.material, true));
const getListProductsSize = createSelector(getListProductsFacets, (state) => mapFacets(state?.size, true));
const getListDropdownButtons = createSelector(getListProductsMaterial, getListProductsSize, (material, size) => {
  return [
    {
      text: Property.M,
      id: Property.M,
      items: material,
    },
    {
      text: Property.S,
      id: Property.S,
      items: size,
    },
  ];
});
const getListProductsTotalItems = createSelector(getListProducts, (state) => state?.totalItems);

const getPresetListsIndustries = createSelector(getProjectsState, (state) => state?.presetListsIndustries);
const getSelectedPresetListsIndustry = createSelector(getProjectsState, (state) => state?.selectedPresetListsIndustry);
const getSelectedSortOrder = createSelector(getProjectsState, (state) => state?.selectedSortOrder);
const getSearchQuery = createSelector(getProjectsState, (state) => state?.searchQuery);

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
  getListProductsItemsLength,
  getListProductsFacets,
  getListProductsCommodity,
  getAppliedMaterialFilters,
  getAppliedSizeFilters,
  getListProductsMaterial,
  getListProductsSize,
  getListDropdownButtons,
  getListProductsTotalItems,
  getSelectedProject,
  getSelectedList,
  getPresetListsIndustries,
  getSelectedPresetListsIndustry,
  getSelectedSortOrder,
  getAppliedCommodityFilters,
  getSearchQuery,
  getSelectedProduct,
  getQuickLists,
  getQuickListItemCount,
};

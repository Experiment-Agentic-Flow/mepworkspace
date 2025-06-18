import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { FacetsItem } from '@hcworkspace/sxmobile/projects/model';

const getActiveFacets = (facets: FacetsItem[]) => {
  return facets?.filter((item) => item.active)?.map((item) => item.value);
};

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
const getProducts = createSelector(getProjectsState, (state) => state?.products);
const getProductsItems = createSelector(getProducts, (state) => state?.items);
const getProductsItemsLength = createSelector(getProductsItems, (state) => state?.length);

const getProductsFacets = createSelector(getProjectsState, (state) => state?.facets);

const getFacetsCommodity = createSelector(getProductsFacets, (state) => state?.commodity);
const getFacetsMaterial = createSelector(getProductsFacets, (state) => state?.material);
const getFacetsSize = createSelector(getProductsFacets, (state) => state?.size);
const getFacetsManufacturer = createSelector(getProductsFacets, (state) => state?.manufacturer);
const getFacetsItemType = createSelector(getProductsFacets, (state) => state?.itemType);

const getActiveCommodity = createSelector(getFacetsCommodity, (state) => getActiveFacets(state));
const getActiveMaterial = createSelector(getFacetsMaterial, (state) => getActiveFacets(state));
const getActiveSize = createSelector(getFacetsSize, (state) => getActiveFacets(state));
const getActiveManufacturer = createSelector(getFacetsManufacturer, (state) => getActiveFacets(state));
const getActiveItemType = createSelector(getFacetsItemType, (state) => getActiveFacets(state));

const getActiveFilters = createSelector(
  getActiveCommodity,
  getActiveMaterial,
  getActiveSize,
  getActiveManufacturer,
  getActiveItemType,
  (commodity, material, size, manufacturer, itemType) => {
    return { commodity, material, size, manufacturer, itemType };
  }
);

const getActiveFiltersCount = createSelector(
  getActiveFilters,
  (filters) => {
    let filtersCount = 0;
    Object.keys(filters).forEach(key => {
      filtersCount += (filters[key]?.length || 0);
    })
    return filtersCount;
  }
);

const getProductsTotalItems = createSelector(getProducts, (state) => state?.totalItems);
const getProductsTotalPages = createSelector(getProducts, (state) => state?.totalPages);

const getPresetListsIndustries = createSelector(getProjectsState, (state) => state?.presetListsIndustries);
const getSelectedPresetListsIndustry = createSelector(getProjectsState, (state) => state?.selectedPresetListsIndustry);
const getSelectedSortOrder = createSelector(getProjectsState, (state) => state?.selectedSortOrder);
const getSearchText = createSelector(getProjectsState, (state) => state?.searchText);

const getAllProjectsItems = createSelector(getAllProjects, (state) => state?.items);
const getSelectedProject = createSelector(getProjectsState, (state) => state?.selectedProject);
const getSelectedList = createSelector(getProjectsState, (state) => state?.selectedList);
const getSelectedProduct = createSelector(getProjectsState, (state) => state?.selectedProduct);
const getActiveMainRoute = createSelector(getProjectsState, (state) => state.activeMainRoute);

const getFilterState = createSelector(getProjectsState, (state) => state.filterState);

export const projectsQuery = {
  getAllProjects,
  getAllProjectsItems,
  getProjectBreadcrumbs,
  getPresetLists,
  getPurchaseLists,
  getPresetListItems,
  getPurchaseListItems,
  getProducts,
  getProductsItems,
  getProductsItemsLength,
  getProductsFacets,
  getFacetsCommodity,
  getActiveCommodity,
  getFacetsMaterial,
  getActiveMaterial,
  getFacetsSize,
  getActiveSize,
  getFacetsManufacturer,
  getActiveManufacturer,
  getFacetsItemType,
  getActiveItemType,
  getActiveFilters,
  getActiveFiltersCount,
  getProductsTotalItems,
  getProductsTotalPages,
  getSelectedProject,
  getSelectedList,
  getPresetListsIndustries,
  getSelectedPresetListsIndustry,
  getSelectedSortOrder,
  getSearchText,
  getSelectedProduct,
  getActiveMainRoute,
  getFilterState,
};

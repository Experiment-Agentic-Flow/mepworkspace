import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { AccordionNode, CheckboxDropdownConfig, FacetsItem, Property } from "@hcworkspace/sxmobile/projects/model";
import { SIDEBAR_ACCORDION_NODES } from "@hcworkspace/sxmobile/projects/feature";

const getActiveFacets = (facets: FacetsItem[]) => {
  // this condition should be treated as all facets selected
  if (facets?.every(item => item.active) || facets?.every(item => !item.active)) {
    return [];
  }
  // otherwise return active items
  return facets?.filter(item => item.active)?.map(item => item.value);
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
const getListProducts = createSelector(getProjectsState, (state) => state?.listProducts);
const getListProductsItems = createSelector(getListProducts, (state) => state?.items);
const getListProductsItemsLength = createSelector(getListProductsItems, (state) => state?.length);
const getListProductsFacets = createSelector(getProjectsState, (state) => state?.facets);
const getFacetsCommodity = createSelector(getListProductsFacets, (state) => state?.commodity);
const getActiveCommodity = createSelector(getFacetsCommodity, (state) => getActiveFacets(state));
const getFacetsMaterial = createSelector(getListProductsFacets, (state) => state?.material);
const getActiveMaterial = createSelector(getFacetsMaterial, (state) => getActiveFacets(state));
const getFacetsSize = createSelector(getListProductsFacets, (state) => state?.size);
const getActiveSize = createSelector(getFacetsSize, (state) => getActiveFacets(state));
const getListDropdownButtons = createSelector(getFacetsMaterial, getFacetsSize, (material, size): CheckboxDropdownConfig[] => {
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
  ].filter((dropdownItem: CheckboxDropdownConfig) => dropdownItem.items.length);
});
const getListProductsTotalItems = createSelector(getListProducts, (state) => state?.totalItems);

const getPresetListsIndustries = createSelector(getProjectsState, (state) => state?.presetListsIndustries);
const getSelectedPresetListsIndustry = createSelector(getProjectsState, (state) => state?.selectedPresetListsIndustry);
const getSelectedSortOrder = createSelector(getProjectsState, (state) => state?.selectedSortOrder);
const getSearchQuery = createSelector(getProjectsState, (state) => state?.searchQuery);

const getAllProjectsItems = createSelector(getAllProjects, (state) => state?.items);
const getSelectedProject = createSelector(getProjectsState, (state) => state?.selectedProject);
const getSidebarTreeData = createSelector(getAllProjectsItems, getSelectedProject, (projects, selectedProject): AccordionNode[] => {
  const children = [];
  projects.forEach(project => {
    children.push({
      id: project.id,
      title: project.projectName,
      route: `projects/${project.id}`,
      borderLeftApplicable: true,
      activeRoute: selectedProject?.id === project.id,
      borderLeft: selectedProject?.id === project.id,
      expanded: selectedProject?.id === project.id,
      children: [
        {
          id: `quick-list-${project.id}`,
          title: 'Quick List',
          route: `projects/${project.id}/quick-list`,
          closeSidebar: true,
          img: './assets/images/quick-list-black.svg',
        }
      ]
    });
  });
  return [
    {
      ...SIDEBAR_ACCORDION_NODES[0],
      expanded: children.some(node => node.expanded),
      children
    },
    {
      ...SIDEBAR_ACCORDION_NODES[1],
    }
  ];
});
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
  getSidebarTreeData,
  getProjectBreadcrumbs,
  getPresetLists,
  getPurchaseLists,
  getPresetListItems,
  getPurchaseListItems,
  getListProducts,
  getListProductsItems,
  getListProductsItemsLength,
  getListProductsFacets,
  getFacetsCommodity,
  getActiveCommodity,
  getFacetsMaterial,
  getActiveMaterial,
  getFacetsSize,
  getActiveSize,
  getListDropdownButtons,
  getListProductsTotalItems,
  getSelectedProject,
  getSelectedList,
  getPresetListsIndustries,
  getSelectedPresetListsIndustry,
  getSelectedSortOrder,
  getSearchQuery,
  getSelectedProduct,
  getQuickLists,
  getQuickListItemCount,
};

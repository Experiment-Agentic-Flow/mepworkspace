import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { createAction, props } from '@ngrx/store';
import {
  FacetsItem,
  FilterType,
  IndustryType,
  Paginated,
  PaginatedProducts,
  PresetList,
  PurchaseList,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { SxmobileProjectsState } from '@hcworkspace/sxmobile/projects/data-access';

export const setProjectsBreadcrumbs = createAction(
  '[Projects] Set Projects BreadCrumbs',
  props<{ projectBreadcrumbs: Breadcrumb[] }>()
);

export const addNewBreadcrumb = createAction(
  '[Projects] Add New Breadcrumb',
  props<{ projectBreadcrumb: Breadcrumb }>()
);

export const projectsBreadcrumbsChanged = createAction(
  '[Projects] Projects Breadcrumbs Changed',
  props<{ index: number }>()
);

export const loadProjects = createAction('[Projects] Load Projects', props<{ pageNumber: number; pageSize: number }>());

export const loadProjectsSuccess = createAction(
  '[Projects] Load Projects Success',
  props<{ projects: Paginated<ProcurementProject> }>()
);

export const loadProjectsFailure = createAction('[Projects] Load Projects Failure', props<{ errorMessage: any }>());

export const resetProjects = createAction('[Projects] Reset Projects');

export const setActiveMainRoute = createAction('[Projects] setActiveMainRoute', props<{ activeMainRoute: string }>());

export const refreshPresetLists = createAction('[Projects] Refresh Preset Lists');
export const refreshPurchaseLists = createAction('[Projects] Refresh Purchase Lists');
export const refreshProducts = createAction('[Projects] Refresh Products');

export const loadPresetLists = createAction(
  '[Projects] Load Preset Lists',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadPresetListsSuccess = createAction(
  '[Projects] Load Preset Lists Success',
  props<{ presetLists: Paginated<PresetList> }>()
);

export const loadPresetListsFailure = createAction(
  '[Projects] Load Preset Lists Failure',
  props<{ errorMessage: any }>()
);

export const loadPurchaseLists = createAction(
  '[Projects] Load Purchase Lists',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadPurchaseListsSuccess = createAction(
  '[Projects] Load Purchase Lists Success',
  props<{ purchaseLists: Paginated<PurchaseList> }>()
);

export const loadPurchaseListsFailure = createAction(
  '[Projects] Load Purchase Lists Failure',
  props<{ errorMessage: any }>()
);

export const setSelectedProject = createAction(
  '[Projects] Set Selected Project',
  props<{ project: ProcurementProject }>()
);

export const resetSelectedProject = createAction('[Projects] Reset Selected Project');

export const setSelectedProduct = createAction('[Projects] Set Selected Product', props<{ product: ProductItem }>());

export const setSelectedList = createAction(
  '[Projects] Set Selected Purchase or Preset List',
  props<{ list: PurchaseList | PresetList }>()
);

export const changeSelectedIndustry = createAction(
  '[Projects] Change Selected Industry',
  props<{ selectedPresetListsIndustry: IndustryType }>()
);

export const changeSelectedSortOrder = createAction(
  '[Projects] Change Selected Sort Order',
  props<{ selectedSortOrder: SortOrder }>()
);

export const setSearchText = createAction('[Projects] Set search text', props<{ searchText: string }>());
export const resetSearchText = createAction('[Projects] Reset search text');

export const applyDropdownFilter = createAction(
  '[Projects] Apply dropdown filter',
  props<{ items: FacetsItem[]; dropdownId: FilterType }>()
);

export const toggleDropdownOptions = createAction(
  '[Projects] Toggle facets list dropdown options',
  props<{ active: boolean; dropdownId: FilterType }>()
);

export const loadProducts = createAction(
  '[Search] Load Products',
  props<{ mode: string; searchText: string; pageSize: number; pageNumber: number }>()
);

export const loadProductsSuccess = createAction(
  '[Search] Load Products Success',
  props<{ products: PaginatedProducts<ProductItem>; mode: string }>()
);

export const updateChildFilters = createAction(
  '[Search] Update Child Filters',
  props<{
    filterType: FilterType;
    parentFilters: FilterType[];
    searchText: string;
    pageSize: number;
    pageNumber: number;
  }>()
);

export const updateChildFiltersSuccess = createAction(
  '[Search] Update Child Filters Success',
  props<{ products: PaginatedProducts<ProductItem>; filterType: FilterType }>()
);

export const updateChildFiltersFailure = createAction(
  '[Search] Update Child Filters Failure',
  props<{
    errorMessage: any;
  }>()
);

export const updateChildFiltersEmptyResponse = createAction('[Search] Update Child Filters Empty Response');

export const loadProductsFailure = createAction('[Search] Load Products Failure', props<{ errorMessage: any }>());

export const loadProjectById = createAction('[Projects] Load Project By Id', props<{ projectId: string }>());

export const loadProjectByIdSuccess = createAction(
  '[Projects] Load Project By Id Success',
  props<{ project: ProcurementProject }>()
);

export const loadProjectByIdFailure = createAction(
  '[Projects] Load Project By Id Failure',
  props<{
    errorMessage: any;
  }>()
);

export const refreshFacets = createAction('[Projects] Refresh facets');

export const clearAllFilters = createAction('[Projects] Clear All Filters');

export const projectsStateUpdateInit = createAction('[Projects] Projects State Update Init');
export const updateProjectsState = createAction(
  '[Projects] Update Projects State',
  props<{ restoredState: SxmobileProjectsState }>()
);

export const resetState = createAction('[Projects] Reset Projects State');

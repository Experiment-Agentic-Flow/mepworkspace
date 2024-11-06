import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { createAction, props } from '@ngrx/store';
import {
  CreateRequisitionRequest,
  FacetsItem,
  IndustryType,
  Paginated,
  PaginatedProducts,
  PresetList,
  ProcurementProject,
  ProductItem,
  PurchaseList,
  RequisitionStatuses,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { RequisitionDetails } from '../../../../model/src/lib/models/requisition-details.model';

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
export const setActiveQuickList = createAction('[Projects] setActiveQuickList', props<{ activeQuickList: string }>());
export const resetActiveQuickList = createAction('[Projects] resetActiveQuickList');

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

export const setCommodityActive = createAction(
  '[Projects] Set commodity active',
  props<{ commodityFilter: string; active: boolean }>()
);

export const applyDropdownFilter = createAction(
  '[Projects] Apply dropdown filter',
  props<{ item: FacetsItem; dropdownId: string }>()
);

export const toggleDropdownOptions = createAction(
  '[Projects] Toggle facets list dropdown options',
  props<{ active: boolean; dropdownId: string }>()
);

export const addToQuickList = createAction(
  '[Projects] Add to quick list',
  props<{ projectId: string; productItem: ProductItem }>()
);

export const updateCustomQuickListItemName = createAction(
  '[Projects] Update custom item name',
  props<{ projectId: string; productItem: ProductItem; name: string }>()
);

export const updateRequisitionName = createAction(
  '[Projects] Update requisition name',
  props<{ projectId: string; name: string }>()
);

export const removeFromQuickList = createAction(
  '[Projects] Remove from quick list',
  props<{ projectId: string; productId: string }>()
);

export const changeProductQuantity = createAction(
  '[Projects] Change product quantity in quick list',
  props<{ projectId: string; productId: string; quantity: number }>()
);

export const addQuickListItemComment = createAction(
  '[Projects] Add quick list item comment',
  props<{ projectId: string; productItem: ProductItem; comment: string }>()
);

export const updateQuickListComment = createAction(
  '[Projects] Update quick list comment',
  props<{ projectId: string; comment: string }>()
);

export const updateQuickListDate = createAction(
  '[Projects] Update quick list date',
  props<{ projectId: string; date: number }>()
);

export const updateQuickListDeliveryAddress = createAction(
  '[Projects] Update quick list delivery address',
  props<{ projectId: string; address: string }>()
);

export const submitQuickList = createAction(
  '[Projects] Submit Quick List',
  props<{
    requisitionPayload: CreateRequisitionRequest;
  }>()
);

export const submitQuickListSuccess = createAction(
  '[Projects] Submit Quick List Success',
  props<{
    projectId: string;
  }>()
);

export const submitQuickListFailure = createAction(
  '[Projects] Submit Quick List Failure',
  props<{
    errorMessage: any;
  }>()
);

export const loadProducts = createAction(
  '[Search] Load Products',
  props<{ mode: string; searchText: string; pageSize: number; pageNumber: number; triggeredBySearch: boolean }>()
);

export const loadProductsSuccess = createAction(
  '[Search] Load Products Success',
  props<{ products: Paginated<ProductItem>; mode: string }>()
);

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

export const setupProductsFacets = createAction('[Projects] Setup products facets');
export const setupFacetsDynamically = createAction('[Projects] Setup products facets Dynamically',
  props<{
    products: PaginatedProducts<ProductItem>; mode: string;
  }>());

export const refreshFacets = createAction('[Projects] Refresh facets');

export const loadRequisitions = createAction(
  '[Projects] Load Requisitions',
  props<{
    pageNumber: number;
    pageSize: number;
    status: RequisitionStatuses;
  }>()
);

export const loadRequisitionsSuccess = createAction(
  '[Projects] Load Requisitions Success',
  props<{ requisitions: Paginated<RequisitionDetails> }>()
);

export const loadRequisitionsFailure = createAction(
  '[Projects] Load Requisitions Failure',
  props<{
    errorMessage: any;
  }>()
);

export const resetRequisitions = createAction('[Projects] Reset Requisitions');

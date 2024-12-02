import { createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

import {
  Facets,
  FacetsItem,
  IndustryType,
  Paginated,
  PaginatedProducts,
  PresetList,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import * as projectsActions from './projects.actions';
import { isEqual } from 'lodash';

export const PROJECTS_FEATURE_KEY = 'projects';

export const projectItemsEqual = (arr1: ProcurementProject[], arr2: ProcurementProject[]) => {
  const normalizeDates = (arr: ProcurementProject[]) =>
    arr?.map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt),
      startDate: new Date(item.startDate),
    }));

  const normalizedArr1 = normalizeDates(arr1);
  const normalizedArr2 = normalizeDates(arr2);

  return isEqual(normalizedArr1, normalizedArr2);
};

export interface SxmobileProjectsState {
  projectBreadcrumbs: Breadcrumb[];
  projects: Paginated<ProcurementProject>;
  presetLists: Paginated<PresetList>;
  purchaseLists: Paginated<PurchaseList>;
  products: PaginatedProducts<ProductItem>;
  facets: Facets;
  presetListsIndustries: string[];
  selectedPresetListsIndustry: IndustryType;
  selectedSortOrder: SortOrder;
  searchText: string;
  selectedProject: ProcurementProject;
  selectedList: PurchaseList | PresetList;
  selectedProduct: ProductItem;
  activeMainRoute: string;
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxmobileProjectsState;
}

export const initialState: SxmobileProjectsState = {
  projectBreadcrumbs: [],
  projects: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
  purchaseLists: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
  presetLists: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
  presetListsIndustries: [],
  selectedPresetListsIndustry: null,
  selectedSortOrder: SortOrder.ASC,
  searchText: null,
  selectedProject: null,
  selectedList: null,
  selectedProduct: null,
  products: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
  facets: {
    commodity: [],
    material: [],
    size: [],
  },
  activeMainRoute: null,
};

export const mapFacets = (facets: FacetsItem[], active: boolean) =>
  facets
    ?.filter((item: FacetsItem) => item.name)
    .map((item: FacetsItem, index: number) => ({
      ...item,
      id: index,
      active,
    }));

export const projectsReducer = createReducer(
  initialState,
  on(projectsActions.setProjectsBreadcrumbs, (state, { projectBreadcrumbs }) => ({
    ...state,
    projectBreadcrumbs,
  })),
  on(projectsActions.addNewBreadcrumb, (state, { projectBreadcrumb }) => {
    const isAlreadyLast = state.projectBreadcrumbs[state.projectBreadcrumbs.length - 1]?.id === projectBreadcrumb.id;
    return {
      ...state,
      projectBreadcrumbs: isAlreadyLast ? state.projectBreadcrumbs : [...state.projectBreadcrumbs, projectBreadcrumb],
    };
  }),
  on(projectsActions.projectsBreadcrumbsChanged, (state, { index }) => ({
    ...state,
    projectBreadcrumbs: state.projectBreadcrumbs.slice(0, index + 1),
  })),
  on(projectsActions.loadProjectsSuccess, (state, action) => {
    const items = [...(action.projects?.items ?? [])];
    if (state.projects.items.length === items.length) {
      if (projectItemsEqual(state.projects.items, action.projects.items)) {
        return state;
      }
    }
    return {
      ...state,
      projects: {
        ...action.projects,
        items,
      },
    };
  }),
  on(projectsActions.setActiveMainRoute, (state, action) => ({
    ...state,
    activeMainRoute: action.activeMainRoute,
  })),
  on(projectsActions.refreshPresetLists, (state) => ({
    ...state,
    presetLists: initialState.presetLists,
  })),
  on(projectsActions.refreshPurchaseLists, (state) => ({
    ...state,
    purchaseLists: initialState.purchaseLists,
  })),
  on(projectsActions.loadPresetListsSuccess, (state, action) => {
    const presetListsIndustries: IndustryType[] = [
      ...new Set([
        ...state?.presetLists?.items.map((item) => item.industryType),
        ...(action?.presetLists?.items?.map((item) => item.industryType) ?? []),
      ]),
    ];
    // By default, when user first open the Purchase list switcher is set to "Electrical" (in case user has two industries available)
    let selectedPresetListsIndustry = presetListsIndustries.length > 1 ? IndustryType.E : presetListsIndustries[0];

    // todo: temp solution, plumbing industry name should be corrected in DB or API
    if (
      selectedPresetListsIndustry === IndustryType.P + IndustryType.M ||
      selectedPresetListsIndustry === IndustryType.P
    ) {
      selectedPresetListsIndustry = IndustryType.P;
    }

    // When user make selection inside Purchase list for industry Electrical/Plumbing, it should be saved across Purchase lists
    // So we shouldn't replace selectedPresetListsIndustry when user navigates to project details page second time (the selectedPresetListsIndustry should remain the same)
    if (JSON.stringify(presetListsIndustries) === JSON.stringify(state.presetListsIndustries)) {
      selectedPresetListsIndustry = state.selectedPresetListsIndustry;
    }
    return {
      ...state,
      presetLists: {
        ...action.presetLists,
        items: [...state?.presetLists?.items, ...(action?.presetLists?.items ?? [])],
      },
      presetListsIndustries,
      selectedPresetListsIndustry,
    };
  }),
  on(projectsActions.loadPurchaseListsSuccess, (state, action) => {
    return {
      ...state,
      purchaseLists: {
        ...action.purchaseLists,
        items: [...state?.purchaseLists?.items, ...(action?.purchaseLists?.items ?? [])],
      },
    };
  }),
  on(projectsActions.setSelectedProject, (state, { project }) => {
    return {
      ...state,
      selectedProject: project === null ? null : { ...state?.selectedProject, ...project },
    };
  }),
  on(projectsActions.resetSelectedProject, (state) => ({
    ...state,
    selectedProject: initialState.selectedProject,
  })),
  on(projectsActions.setSelectedList, (state, { list }) => ({
    ...state,
    selectedList: list,
  })),
  on(projectsActions.changeSelectedIndustry, (state, { selectedPresetListsIndustry }) => ({
    ...state,
    selectedPresetListsIndustry,
  })),
  on(projectsActions.changeSelectedSortOrder, (state, { selectedSortOrder }) => ({
    ...state,
    selectedSortOrder,
  })),
  on(projectsActions.setSearchText, (state, { searchText }) => ({
    ...state,
    searchText,
  })),
  on(projectsActions.resetSearchText, (state) => ({
    ...state,
    searchText: initialState.searchText,
  })),
  on(projectsActions.setCommodityActive, (state, { commodityFilter, active }) => ({
    ...state,
    facets: {
      ...state?.facets,
      commodity: state?.facets?.commodity.map((item) => (commodityFilter === item.value ? { ...item, active } : item)),
    },
  })),
  on(projectsActions.applyDropdownFilter, (state, { item, dropdownId }) => ({
    ...state,
    facets: {
      ...state.facets,
      [dropdownId]: state.facets[dropdownId]?.map((facetItem) =>
        facetItem.value === item.value
          ? {
              ...facetItem,
              active: item.active,
            }
          : facetItem
      ),
    },
  })),
  on(projectsActions.toggleDropdownOptions, (state, { active, dropdownId }) => ({
    ...state,
    facets: {
      ...state.facets,
      [dropdownId]: state.facets[dropdownId]?.map((facetItem: any) => ({
        ...facetItem,
        active,
      })),
    },
  })),
  on(projectsActions.setSelectedProduct, (state, { product }) => ({
    ...state,
    selectedProduct: product,
  })),
  on(projectsActions.loadProductsSuccess, (state, action) => {
    let commodity;
    let material;
    let size;
    if (action.updateFacets.updateCommodity) {
      commodity = mapFacets(action.products?.facets?.commodity, false);
      const activeCommodity = state.facets?.commodity?.filter((item) => item.active);
      commodity = commodity?.map((item) => {
        const index = activeCommodity.findIndex((i) => i.name === item.name);
        return {
          ...item,
          active: index > -1,
        };
      });
    } else {
      commodity = state.facets?.commodity;
    }
    if (action.updateFacets.updateMaterial) {
      material = mapFacets(action.products?.facets?.material, true);
    } else {
      material = state.facets?.material;
    }
    if (action.updateFacets.updateSize) {
      size = mapFacets(action.products?.facets?.size, true);
    } else {
      size = state.facets?.size;
    }
    return {
      ...state,
      products: {
        ...action.products,
        items:
          action.mode === SearchLoadTypes.New
            ? action.products?.items ?? []
            : [...state.products.items, ...(action.products?.items ?? [])],
      },
      facets: {
        commodity,
        material,
        size,
      },
    };
  }),
  on(projectsActions.refreshProducts, (state) => ({
    ...state,
    products: {
      ...initialState.products,
    },
  })),

  on(projectsActions.loadProjectByIdSuccess, (state, { project }) => ({
    ...state,
    selectedProject: { ...state?.selectedProject, ...project },
  })),
  on(projectsActions.refreshFacets, (state, action) => ({
    ...state,
    products: {
      ...state.products,
      facets: initialState.facets,
    },
    facets: initialState.facets,
  })),

  on(projectsActions.clearAllFilters, (state, action) => ({
    ...state,
    facets: {
      ...state?.facets,
      commodity: state?.facets?.commodity.map((item) => (item.active ? { ...item, active: false } : item)),
      material: state?.facets?.material?.map((item) => (!item.active ? { ...item, active: true } : item)),
      size: state?.facets?.size?.map((item) => (!item.active ? { ...item, active: true } : item)),
    },
  }))
);

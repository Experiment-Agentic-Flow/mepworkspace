import { createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

import {
  Facets,
  FacetsItem,
  FilterItemState,
  FilterType,
  IndustryType,
  Paginated,
  PaginatedProducts,
  PresetList,
  PurchaseList,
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
  filterState: FilterItemState[];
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

const defaultFilterStateItem = {
  type: null,
  shouldUpdate: null,
};

const emptyPaginatedState = {
  items: [],
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
};

const initialFilterState = Object.keys(FilterType).map(() => ({ ...defaultFilterStateItem }));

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
    manufacturer: [],
    itemType: [],
  },
  filterState: initialFilterState,
  activeMainRoute: null,
};

const emptyStateCopy = {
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
    manufacturer: [],
    itemType: [],
  },
  filterState: Object.keys(FilterType).map(() => ({ ...defaultFilterStateItem })),
  activeMainRoute: null,
};

export const notSpecified = 'Not specified';

export const mapFacets = (facets: FacetsItem[], active: boolean = false) =>
  [...(facets ?? [])]
    .sort((a, b) => {
      if (a.name === null && a.value === null) return -1;
      if (b.name === null && b.value === null) return 1;
      return 0;
    })
    .map((item: FacetsItem, index: number) => ({
      ...item,
      name: item.name === null && item.value === null ? notSpecified : item.name,
      id: index,
      active,
    }));

export const projectsReducer = createReducer(
  initialState,
  on(projectsActions.updateProjectsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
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
    presetLists: emptyPaginatedState,
  })),
  on(projectsActions.refreshPurchaseLists, (state) => ({
    ...state,
    purchaseLists: emptyPaginatedState,
  })),
  on(projectsActions.loadPresetListsSuccess, (state, action) => {
    const allIndustries = [
      ...(state?.presetLists?.items.map((item) => item.industryType) ?? []),
      ...(action?.presetLists?.items?.map((item) => item.industryType) ?? []),
    ];

    const presetListsIndustries: IndustryType[] = allIndustries.filter(
      (industry, index, self) => self.indexOf(industry) === index
    );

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
    if (
      JSON.stringify(presetListsIndustries) === JSON.stringify(state.presetListsIndustries) &&
      !!state?.selectedPresetListsIndustry
    ) {
      selectedPresetListsIndustry = state.selectedPresetListsIndustry;
    }

    return {
      ...state,
      presetLists: {
        ...action.presetLists,
        items: [
          ...new Map(
            [...(state?.presetLists?.items ?? []), ...(action?.presetLists?.items ?? [])].map((item) => [item.id, item])
          ).values(),
        ],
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
        items: [
          ...new Map(
            [...(state?.purchaseLists?.items ?? []), ...(action?.purchaseLists?.items ?? [])].map((item) => [
              item.id,
              item,
            ])
          ).values(),
        ],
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
  on(projectsActions.applyFilter, (state, { items, filterType }) => {
    let filterState = [...state.filterState];
    const excludeFilter = items?.every((item) => !item.active);
    const index = filterState.findIndex((item) => item.type === filterType);

    // When user select filter option and then deselect it, this filter is no longer a priority, and it is filtered based on selected options in other filters
    if (excludeFilter && index > -1) {
      const updatedFilterState = [...emptyStateCopy.filterState];
      const tempFilterState = [];
      filterState.forEach((item, i) => {
        if (item.type && index !== i) {
          tempFilterState.push({ ...item, shouldUpdate: true });
        }
      });
      updatedFilterState.forEach((item, i) => {
        if (tempFilterState[i]) {
          updatedFilterState[i] = tempFilterState[i];
        }
      });
      filterState = updatedFilterState;
      return {
        ...state,
        facets: {
          ...state.facets,
          [filterType]: items,
        },
        filterState,
      };
    }

    // Default behaviour - find available index in filter state to assign the priority for current filter
    let nextAvailableIndex = filterState.findIndex((item) => item.type === null);
    if (index === -1) {
      filterState[nextAvailableIndex] = {
        ...filterState[nextAvailableIndex],
        type: filterType,
      };
    }
    for (let i = 0; i < filterState.length; i++) {
      if (filterState[i].type) {
        const shouldUpdate = index === -1 ? i > nextAvailableIndex : i > index;
        filterState[i] = { ...filterState[i], shouldUpdate };
      }
    }
    return {
      ...state,
      facets: {
        ...state.facets,
        [filterType]: items,
      },
      filterState,
    };
  }),
  on(projectsActions.applyAllFilterOptions, (state, { active, filterType }) => {
    let filterState = [...state.filterState];
    const excludeFilter = active;
    const index = filterState.findIndex((item) => item.type === filterType);

    // When user select filter option and then deselect it, this filter is no longer a priority, and it is filtered based on selected options in other filters
    if (excludeFilter && index > -1) {
      const updatedFilterState = [...emptyStateCopy.filterState];
      const tempFilterState = [];
      filterState.forEach((item, i) => {
        if (item.type && index !== i) {
          tempFilterState.push({ ...item, shouldUpdate: true });
        }
      });
      updatedFilterState.forEach((item, i) => {
        if (tempFilterState[i]) {
          updatedFilterState[i] = tempFilterState[i];
        }
      });
      filterState = updatedFilterState;
      return {
        ...state,
        facets: {
          ...state.facets,
          [filterType]: state.facets[filterType]?.map((facetItem: any) => ({
            ...facetItem,
            active,
          })),
        },
        filterState,
      };
    }

    // Default behaviour - find available index in filter state to assign the priority for current filter
    let nextAvailableIndex = filterState.findIndex((item) => item.type === null);
    if (index === -1) {
      filterState[nextAvailableIndex] = {
        ...filterState[nextAvailableIndex],
        type: filterType,
      };
    }
    for (let i = 0; i < filterState.length; i++) {
      if (filterState[i].type) {
        const shouldUpdate = index === -1 ? i > nextAvailableIndex : i > index;
        filterState[i] = { ...filterState[i], shouldUpdate };
      }
    }

    return {
      ...state,
      facets: {
        ...state.facets,
        [filterType]: state.facets[filterType]?.map((facetItem: any) => ({
          ...facetItem,
          active,
        })),
      },
      filterState,
    };
  }),
  on(projectsActions.setSelectedProduct, (state, { product }) => ({
    ...state,
    selectedProduct: product,
  })),
  on(projectsActions.loadProductsSuccess, (state, action) => {
    const facets = { ...state.facets };
    const filterTypes = Object.values(FilterType);
    const initialLoad = state?.filterState?.every((item) => item.type === null);
    if (initialLoad) {
      filterTypes.forEach((filterType) => {
        facets[filterType] = mapFacets(action.products?.facets[filterType]);
      });
    } else {
      filterTypes.forEach((filterType) => {
        const filter = state.filterState?.find((item) => item.type === filterType);
        if (!filter) {
          facets[filterType] = mapFacets(action.products?.facets[filterType]);
        }
      });
    }
    return {
      ...state,
      products: {
        ...action.products,
        items: action.products?.items,
      },
      facets,
    };
  }),
  on(projectsActions.updateChildFiltersSuccess, (state, action) => {
    const facets = { ...state.facets };
    const previouslyApplied = facets[action.filterType];
    facets[action.filterType] = mapFacets(action.products?.facets[action.filterType]).map((item) => {
      const active = previouslyApplied.find((i) => i.value === item.value && i.name === item.name)?.active;
      return active ? { ...item, active } : item;
    });
    return {
      ...state,
      facets,
    };
  }),
  on(projectsActions.refreshProducts, (state) => ({
    ...state,
    products: {
      ...emptyPaginatedState,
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
      facets: emptyStateCopy?.facets,
    },
    facets: emptyStateCopy?.facets,
  })),

  on(projectsActions.clearAllFilters, (state, action) => ({
    ...state,
    facets: {
      commodity: state?.facets?.commodity?.map((item) => ({ ...item, active: false })),
      material: state?.facets?.material?.map((item) => ({ ...item, active: false })),
      size: state?.facets?.size?.map((item) => ({ ...item, active: false })),
      manufacturer: state?.facets?.manufacturer?.map((item) => ({ ...item, active: false })),
      itemType: state?.facets?.itemType?.map((item) => ({ ...item, active: false })),
    },
    filterState: emptyStateCopy.filterState,
  })),

  on(projectsActions.resetState, () => {
    return initialState;
  })
);

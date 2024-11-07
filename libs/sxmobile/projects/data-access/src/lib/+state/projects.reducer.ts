import { createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

import {
  Facets,
  FacetsItem,
  IndustryType,
  Paginated,
  PaginatedProducts,
  PresetList,
  ProcurementProject,
  ProductItem,
  PurchaseList,
  QuantityUom,
  RequisitionDetails, SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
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

export const facetItemsEqual = (arr1: FacetsItem[], arr2: FacetsItem[]) => {
  const ignoreActive = (arr: FacetsItem[]) =>
    arr.map((item) => ({
      ...item,
      active: false,
    }));

  const normalizedArr1 = ignoreActive(arr1);
  const normalizedArr2 = ignoreActive(arr2);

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
  quickLists: {};
  activeMainRoute: string;
  activeQuickList: string;
  requisitions: Paginated<RequisitionDetails>;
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
  quickLists: {},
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
  requisitions: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
  activeMainRoute: null,
  activeQuickList: null,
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
  on(projectsActions.setActiveQuickList, (state, action) => ({
    ...state,
    activeQuickList: action.activeQuickList,
  })),
  on(projectsActions.resetActiveQuickList, (state) => ({
    ...state,
    activeQuickList: initialState.activeQuickList,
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
  on(projectsActions.setSelectedProject, (state, { project }) => ({
    ...state,
    selectedProject: { ...state?.selectedProject, ...project },
  })),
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
  on(projectsActions.addToQuickList, (state, { projectId, productItem }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];

    existingList.push({
      ...productItem,
      quantity: productItem.quantity ? productItem.quantity : 1,
      quantityUom: productItem.quantityUom ? productItem.quantityUom : QuantityUom.EA,
    });

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),
  on(projectsActions.removeFromQuickList, (state, { projectId, productId }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productId);

    if (index !== -1) {
      existingList.splice(index, 1);
    }

    if (!existingList.length) {
      const { [projectId]: omittedProperty, ...remainingQuickLists }: { [key: string]: {} } = updatedQuickLists;
      return {
        ...state,
        quickLists: remainingQuickLists,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(projectsActions.changeProductQuantity, (state, { projectId, productId, quantity }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productId);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        quantity,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(projectsActions.addQuickListItemComment, (state, { projectId, productItem, comment }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productItem.id);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        comment,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),

  on(projectsActions.updateQuickListComment, (state, { projectId, comment }) => {
    const updatedQuickLists = state.quickLists;
    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        comment,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),

  on(projectsActions.updateQuickListDate, (state, { projectId, date }) => {
    const updatedQuickLists = state.quickLists || {};
    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        date,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),

  on(projectsActions.updateQuickListDeliveryAddress, (state, { projectId, address }) => {
    const updatedQuickLists = state.quickLists || {};

    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        address,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  }),

  on(projectsActions.submitQuickListSuccess, (state, { projectId }) => {
    const updatedQuickLists = { ...state.quickLists };

    delete updatedQuickLists[projectId];

    return {
      ...state,
      quickLists: updatedQuickLists,
    };
  }),
  on(projectsActions.loadProductsSuccess, (state, action) => ({
    ...state,
    products: {
      ...action.products,
      items:
        action.mode === SearchLoadTypes.New
          ? action.products?.items ?? []
          : [...state.products.items, ...(action.products?.items ?? [])],
    },
  })),
  on(projectsActions.refreshProducts, (state) => ({
    ...state,
    products: {
      ...initialState.products,
    },
  })),

  on(projectsActions.updateCustomQuickListItemName, (state, { projectId, productItem, name }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];
    const index = existingList.findIndex((item) => item.id === productItem.id);

    if (index !== -1) {
      existingList[index] = {
        ...existingList[index],
        productName: name,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: {
          ...updatedQuickLists[projectId],
          items: existingList,
        },
      },
    };
  }),
  on(projectsActions.loadProjectByIdSuccess, (state, { project }) => ({
    ...state,
    selectedProject: { ...state?.selectedProject, ...project },
  })),
  on(projectsActions.setupProductsFacets, (state, action) => {
    if (action.triggeredBySearch) {
      const facets = state?.products?.facets;
      const commodity = mapFacets(facets.commodity, false);
      const activeCommodities = state.facets?.commodity?.filter((item) => item.active);
      const mappedCommodity = commodity.map((item) => {
        const index = activeCommodities.findIndex((i) => i.name === item.name);
        return {
          ...item,
          active: index > -1,
        };
      });
      const mappedFacets = {
        commodity: mappedCommodity,
        material: mapFacets(facets.material, true),
        size: mapFacets(facets.size, true),
      };
      return {
        ...state,
        facets: mappedFacets,
      };
    } else {
      const facets = state?.products?.facets;
      if (!facets) return state;
      const mappedFacets = {
        commodity: state.facets.commodity.length ? (facets.commodity.length > state.facets.commodity.length ? facets.commodity : state.facets.commodity) : mapFacets(facets.commodity, false),
        material: mapFacets(facets.material, true),
        size: mapFacets(facets.size, true),
      };
      const isEqual = ['commodity', 'material', 'size'].every((prop) =>
        facetItemsEqual(mappedFacets[prop], state.facets[prop])
      );
      return isEqual ? state : { ...state, facets: mappedFacets };
    }
  }),
  on(projectsActions.refreshFacets, (state, action) => ({
    ...state,
    products: {
      ...state.products,
      facets: initialState.facets,
    },
    facets: initialState.facets,
  })),

  on(projectsActions.loadRequisitionsSuccess, (state, action) => {
    return {
      ...state,
      requisitions: {
        ...action.requisitions,
        items: action.requisitions.items ?? [],
      },
    };
  }),

  on(projectsActions.updateRequisitionName, (state, { projectId, name }) => {
    const updatedQuickLists = state.quickLists || {};

    let existingList = !!updatedQuickLists[projectId] ? [updatedQuickLists[projectId]] : [];

    if (existingList.length) {
      existingList = {
        ...existingList[0],
        name,
      };
    }

    return {
      ...state,
      quickLists: {
        ...updatedQuickLists,
        [projectId]: existingList,
      },
    };
  })
);

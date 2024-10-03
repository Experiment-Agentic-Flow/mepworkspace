import { createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

import {
  AccordionNode,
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
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import * as projectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export const SIDEBAR_TREE_DATA: AccordionNode[] = [
  {
    id: 'projects',
    title: 'Projects',
    borderBottom: true,
    topLevel: true,
    img: './assets/icons/folder-outline-black.svg',
  },
  {
    id: 'requisitions',
    title: 'Requisitions',
    route: '/projects/requisitions',
    borderBottom: true,
    topLevel: true,
    img: './assets/icons/clipboard-black.svg',
    closeSidebar: true
  },
];

export interface SxmobileProjectsState {
  sidebarData: AccordionNode[];
  projectBreadcrumbs: Breadcrumb[];
  projects: Paginated<ProcurementProject>;
  presetLists: Paginated<PresetList>;
  purchaseLists: Paginated<PurchaseList>;
  listProducts: PaginatedProducts<ProductItem>;
  facets: Facets;
  presetListsIndustries: string[];
  selectedPresetListsIndustry: IndustryType;
  selectedSortOrder: SortOrder;
  searchQuery: string;
  selectedProject: ProcurementProject;
  selectedList: PurchaseList | PresetList;
  selectedProduct: ProductItem;
  quickLists: {};
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxmobileProjectsState;
}

export const initialState: SxmobileProjectsState = {
  sidebarData: SIDEBAR_TREE_DATA,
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
  searchQuery: null,
  selectedProject: null,
  selectedList: null,
  selectedProduct: null,
  quickLists: {},
  listProducts: {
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
  on(projectsActions.loadProjectsSuccess, (state, action) => ({
    ...state,
    projects: {
      ...action.projects,
      items: [...state.projects.items, ...(action.projects?.items ?? [])],
    },
  })),
  on(projectsActions.resetProjects, (state) => ({
    ...state,
    projects: initialState.projects,
  })),
  on(projectsActions.setSidebarData, (state, action) => {
    if (state.sidebarData) {
      let children = [];
      action.projects.items.forEach(project => {
        children.push({
          id: project.id,
          type: 'project',
          title: project.projectName,
          route: `projects/${project.id}`,
          activeRoute: state.selectedProject?.id === project.id,
          borderLeft: state.selectedProject?.id === project.id,
          expanded: state.selectedProject?.id === project.id,
          children: [
            {
              id: `quick-list-${project.id}`,
              type: 'quickList',
              title: 'Quick List',
              route: `projects/${project.id}/quick-list`,
              closeSidebar: true,
              img: './assets/images/quick-list-black.svg',
            }
          ]
        });
      });
      return {
        ...state,
        sidebarData: [
          {
            ...state.sidebarData[0],
            expanded: children.some((node) => node.expanded),
            children:
              children.length && children.length !== state.sidebarData[0]?.children?.length
                ? children
                : state.sidebarData[0].children,
          },
          state.sidebarData[1],
        ],
      };
    }
    return state;
  }),
  on(projectsActions.setActiveSidebarItem, (state, action) => {
    if (action.item.id === 'projects' || action.item.id === 'requisitions') {
      if (action.item.id === 'projects') {
        return {
          ...state,
          sidebarData: [
            {
              ...state.sidebarData[0],
              expanded: !state.sidebarData[0].expanded,
              activeRoute: true,
            },
            {
              ...state.sidebarData[1],
              activeRoute: false,
              expanded: false,
            },
          ],
        };
      } else {
        return {
          ...state,
          sidebarData: [
            {
              ...state.sidebarData[0],
              expanded: false,
              activeRoute: false,
              children: state.sidebarData[0].children.map(project => {
                return {
                  ...project,
                  expanded: false,
                  activeRoute: false,
                  borderLeft: false,
                  children: project.children.map(quickList => {
                    return {
                      ...quickList,
                      expanded: false,
                      activeRoute: false,
                    };
                  })
                }
              }),
            },
            {
              ...state.sidebarData[1],
              activeRoute: true,
            },
          ],
        };
      }
    } else {
      if (action.item.type === 'project') {
        const children = state.sidebarData[0].children.map(item => {
          return {
            ...item,
            activeRoute: item.id === action.item.id,
            expanded: item.id === action.item.id,
            borderLeft: item.id === action.item.id,
          };
        });
        return {
          ...state,
          sidebarData: [
            {
              ...state.sidebarData[0],
              children,
            },
            state.sidebarData[1],
          ],
        };
      } else if (action.item.type === 'quickList') {
        const children = state.sidebarData[0].children.map(project => {
          return {
            ...project,
            children: project.children.map(quickList => {
              return {
                ...quickList,
                activeRoute: quickList.id === action.item.id,
              };
            })
          }
        });
        return {
          ...state,
          sidebarData: [
            {
              ...state.sidebarData[0],
              children,
            },
            state.sidebarData[1],
          ],
        };
      }
    }
  }),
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
  on(projectsActions.setSearchQuery, (state, { searchQuery }) => ({
    ...state,
    searchQuery,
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
  on(projectsActions.setSelectedProduct, (state, { product }) => ({
    ...state,
    selectedProduct: product,
  })),
  on(projectsActions.addToQuickList, (state, { projectId, productItem }) => {
    const updatedQuickLists = state.quickLists;
    const existingList = updatedQuickLists[projectId]?.items?.length ? [...updatedQuickLists[projectId]?.items] : [];

    existingList.push({
      ...productItem,
      quantity: productItem.quantity ? productItem.quantity : 100,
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
  on(projectsActions.loadListProductsSuccess, (state, action) => ({
    ...state,
    listProducts: {
      ...action.listProducts,
      items: [...state.listProducts?.items, ...(action.listProducts?.items ?? [])],
    },
  })),

  on(projectsActions.refreshListProducts, (state) => ({
    ...state,
    listProducts: {
      ...initialState.listProducts,
      facets: state.listProducts.facets,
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
    const facets = state?.listProducts?.facets;
    if (!facets) return state;
    return {
      ...state,
      facets: {
        commodity: mapFacets(facets.commodity, false),
        material: mapFacets(facets.material, true),
        size: mapFacets(facets.size, true),
      },
    };
  }),
  on(projectsActions.refreshFacets, (state, action) => ({
    ...state,
    listProducts: {
      ...state.listProducts,
      facets: initialState.facets,
    },
    facets: initialState.facets,
  }))
);

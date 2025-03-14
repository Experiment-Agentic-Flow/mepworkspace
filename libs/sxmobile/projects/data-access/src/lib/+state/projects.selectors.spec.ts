import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { getProjectsState, projectsQuery } from './projects.selectors';
import { IndustryType, Paginated, PresetList, PurchaseList, SortOrder } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/shared/model';
import { MOCK_FACETS } from '../../../../feature/src/lib/assets/constants/mock-facets.constants';

describe('Projects Selectors', () => {
  let storeState: {
    projects: SxmobileProjectsState;
  };

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const mockPresetLists: PresetList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
    },
  ];

  const mockPurchaseLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
  ];

  const mockProductItem = MOCK_PURCHASE_LIST_ITEMS[0];

  const mockProductsResponse = {
    items: [mockProductItem],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 10,
    facets: MOCK_FACETS,
  };

  beforeEach(() => {
    storeState = {
      projects: {
        projectBreadcrumbs: [],
        projects: { items: mockProjects } as Paginated<ProcurementProject>,
        purchaseLists: { items: mockPurchaseLists } as Paginated<PurchaseList>,
        presetListsIndustries: [IndustryType.E, IndustryType.P],
        selectedPresetListsIndustry: IndustryType.E,
        presetLists: { items: mockPresetLists } as Paginated<PresetList>,
        selectedProject: mockProjects[0],
        selectedList: mockPurchaseLists[0],
        selectedProduct: mockProductItem,
        products: mockProductsResponse,
        facets: mockProductsResponse.facets,
        filterState: [],
        selectedSortOrder: SortOrder.ASC,
        searchText: '',
        activeMainRoute: null,
      },
    };
  });

  describe('getProjectsState', () => {
    it('should select the feature state', () => {
      const mockProjectsState: SxmobileProjectsState = {
        projectBreadcrumbs: [],
        projects: { items: mockProjects } as Paginated<ProcurementProject>,
        purchaseLists: { items: mockPurchaseLists } as Paginated<PurchaseList>,
        presetListsIndustries: [IndustryType.E, IndustryType.P],
        selectedPresetListsIndustry: IndustryType.E,
        presetLists: { items: mockPresetLists } as Paginated<PresetList>,
        selectedProject: undefined,
        selectedList: undefined,
        selectedProduct: mockProductItem,
        products: undefined,
        facets: mockProductsResponse.facets,
        filterState: [],
        selectedSortOrder: SortOrder.ASC,
        searchText: '',
        activeMainRoute: null,
      };
      const state = {
        [PROJECTS_FEATURE_KEY]: mockProjectsState,
      };

      const result = getProjectsState(state);
      expect(result).toBe(mockProjectsState);
    });
  });

  describe('getProjectBreadcrumbs', () => {
    it('should return project breadcrumbs', () => {
      storeState = {
        projects: {
          ...storeState.projects,
          projectBreadcrumbs: [{ name: 'project', path: '/project' }],
        },
      };
      const result = projectsQuery.getProjectBreadcrumbs(storeState);

      expect(result).toEqual([{ name: 'project', path: '/project' }]);
    });
  });

  it('getAllProjects should return the current projects', () => {
    const result = projectsQuery.getAllProjects(storeState);
    expect(result).toEqual({ items: mockProjects });
  });

  it('getAllProjectsItems should return the current projects', () => {
    const result = projectsQuery.getAllProjectsItems(storeState);
    expect(result).toEqual(mockProjects);
  });

  it('getPresetLists should return the current preset lists', () => {
    const result = projectsQuery.getPresetLists(storeState);
    expect(result).toEqual({ items: mockPresetLists });
  });

  it('getPresetListsItems should return the current preset list items', () => {
    const result = projectsQuery.getPresetListItems(storeState);
    expect(result).toEqual(mockPresetLists);
  });

  it('getPurchaseLists should return the current purchase lists', () => {
    const result = projectsQuery.getPurchaseLists(storeState);
    expect(result).toEqual({ items: mockPurchaseLists });
  });

  it('getPurchaseListItems should return the current purchase list items', () => {
    const result = projectsQuery.getPurchaseListItems(storeState);
    expect(result).toEqual(mockPurchaseLists);
  });

  it('getProducts should return the current list of products', () => {
    const result = projectsQuery.getProducts(storeState);
    expect(result).toEqual(mockProductsResponse);
  });

  it('getProductsItems should return the current list of products items', () => {
    const result = projectsQuery.getProductsItems(storeState);
    expect(result).toEqual(mockProductsResponse.items);
  });

  it('getProductsItemsLength should return the current list of products items length', () => {
    const result = projectsQuery.getProductsItemsLength(storeState);
    expect(result).toEqual(mockProductsResponse.items.length);
  });

  it('getProductsFacets should return the current list of products facets', () => {
    const result = projectsQuery.getProductsFacets(storeState);
    expect(result).toEqual(mockProductsResponse.facets);
  });

  it('getProductsCommodity should return the current list of products commodity', () => {
    const result = projectsQuery.getFacetsCommodity(storeState);
    expect(result).toEqual(mockProductsResponse.facets.commodity);
  });

  it('getProductsMaterial should return the current list of products material', () => {
    const result = projectsQuery.getFacetsMaterial(storeState);
    expect(result).toEqual(mockProductsResponse.facets.material);
  });

  it('getProductsSize should return the current list of products size', () => {
    const result = projectsQuery.getFacetsSize(storeState);
    expect(result).toEqual(mockProductsResponse.facets.size);
  });

  it('getFacetsItemType should return the current list of products size', () => {
    const result = projectsQuery.getFacetsItemType(storeState);
    expect(result).toEqual(mockProductsResponse.facets.itemType);
  });

  it('getProductsTotalItems should return the current list of products TotalItems', () => {
    const result = projectsQuery.getProductsTotalItems(storeState);
    expect(result).toEqual(mockProductsResponse.totalItems);
  });

  it('getProductsTotalPages should return products total pages', () => {
    const result = projectsQuery.getProductsTotalPages(storeState);
    expect(result).toEqual(mockProductsResponse.totalPages);
  });

  it('getSelectedProject should return the selected project', () => {
    const result = projectsQuery.getSelectedProject(storeState);
    expect(result).toEqual(mockProjects[0]);
  });

  it('getSelectedList should return the selected Purchase List', () => {
    const result = projectsQuery.getSelectedList(storeState);
    expect(result).toEqual(mockPurchaseLists[0]);
  });

  it('getSelectedProduct should return the selected product', () => {
    const result = projectsQuery.getSelectedProduct(storeState);
    expect(result).toEqual(mockProductItem);
  });

  it('getPresetListsIndustries should return the Preset Lists Industries', () => {
    const result = projectsQuery.getPresetListsIndustries(storeState);
    expect(result).toEqual([IndustryType.E, IndustryType.P]);
  });

  it('getSelectedPresetListsIndustry should return the Selected Preset Lists Industry', () => {
    const result = projectsQuery.getSelectedPresetListsIndustry(storeState);
    expect(result).toEqual(IndustryType.E);
  });

  describe('getActiveCommodity', () => {
    it('should return only active commodities', () => {
      const state = {
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            commodity: mockProductsResponse.facets.commodity.map((item, i) => ({ ...item, active: i === 0 })),
          },
        },
      };
      const result = projectsQuery.getActiveCommodity(state);
      expect(result).toEqual([mockProductsResponse.facets.commodity[0].value]);
    });

    it('should return an empty array when all commodities are inactive', () => {
      const result = projectsQuery.getActiveCommodity({
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            commodity: mockProductsResponse.facets.commodity.map((c) => ({ ...c, active: false })),
          },
        },
      });
      expect(result).toEqual([]);
    });
  });

  describe('getActiveMaterial', () => {
    it('should return only active materials', () => {
      const state = {
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            material: mockProductsResponse.facets.material.map((item, i) => ({ ...item, active: i === 0 })),
          },
        },
      };
      const result = projectsQuery.getActiveMaterial(state);
      expect(result).toEqual([mockProductsResponse.facets.material[0].value]);
    });

    it('should return an empty array when no material is active', () => {
      const result = projectsQuery.getActiveMaterial({
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            material: mockProductsResponse.facets.material.map((item) => ({ ...item, active: false })),
          },
        },
      });
      expect(result).toEqual([]);
    });
  });

  describe('getActiveSize', () => {
    it('should return only active sizes', () => {
      const state = {
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            size: mockProductsResponse.facets.size.map((item, i) => ({ ...item, active: i === 0 })),
          },
        },
      };
      const result = projectsQuery.getActiveSize(state);
      expect(result).toEqual([mockProductsResponse.facets.size[0].value]);
    });

    it('should return an empty array when no size is active', () => {
      const result = projectsQuery.getActiveSize({
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            size: mockProductsResponse.facets.size.map((item) => ({ ...item, active: false })),
          },
        },
      });
      expect(result).toEqual([]);
    });
  });

  describe('getActiveItemType', () => {
    it('should return only active item types', () => {
      const state = {
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            itemType: mockProductsResponse.facets.itemType.map((item, i) => ({ ...item, active: i === 0 })),
          },
        },
      };
      const result = projectsQuery.getActiveItemType(state);
      expect(result).toEqual([mockProductsResponse.facets.itemType[0].value]);
    });

    it('should return an empty array when no item type is active', () => {
      const result = projectsQuery.getActiveItemType({
        ...storeState,
        projects: {
          ...storeState.projects,
          facets: {
            ...storeState.projects.facets,
            itemType: mockProductsResponse.facets.itemType.map((item) => ({ ...item, active: false })),
          },
        },
      });
      expect(result).toEqual([]);
    });
  });

  describe('getSelectedSortOrder', () => {
    it('should return the selected sort order', () => {
      const result = projectsQuery.getSelectedSortOrder(storeState);
      expect(result).toEqual(SortOrder.ASC);
    });

    it('should return undefined if no sort order is selected', () => {
      storeState.projects.selectedSortOrder = undefined;
      const result = projectsQuery.getSelectedSortOrder(storeState);
      expect(result).toBeUndefined();
    });
  });

  describe('getSearchText', () => {
    it('should return the search query', () => {
      const sampleQuery = 'sample query';
      storeState.projects.searchText = sampleQuery;
      const result = projectsQuery.getSearchText(storeState);
      expect(result).toEqual(sampleQuery);
    });

    it('should return an empty string when no search query is provided', () => {
      storeState.projects.searchText = '';
      const result = projectsQuery.getSearchText(storeState);
      expect(result).toEqual('');
    });
  });

  describe('getActiveMainRoute', () => {
    it('should return active main state', () => {
      const result = projectsQuery.getFilterState(storeState);
      expect(result).toEqual(storeState.projects.filterState);
    });
  });

  describe('getFilterState', () => {
    it('should return active main state', () => {
      const result = projectsQuery.getActiveMainRoute(storeState);
      expect(result).toEqual(storeState.projects.activeMainRoute);
    });
  });

  describe('getActiveManufacturer', () => {
    it('should return empty array when there is no active manufacturer', () => {
      const result = projectsQuery.getActiveManufacturer(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('Selectors: getActiveFilters & getActiveFiltersCount', () => {
    const mockState = {
      commodity: ['Nipples'],
      material: ['Steel', 'Aluminum'],
      size: ['1', '2'],
      manufacturer: [],
      itemType: ['Item type'],
    };

    it('should return active filters correctly', () => {
      const result = projectsQuery.getActiveFilters.projector(
        mockState.commodity,
        mockState.material,
        mockState.size,
        mockState.manufacturer,
        mockState.itemType
      );

      expect(result).toEqual({
        commodity: ['Nipples'],
        material: ['Steel', 'Aluminum'],
        size: ['1', '2'],
        manufacturer: [],
        itemType: ['Item type'],
      });
    });

    it('should return the correct active filters count', () => {
      const filters = projectsQuery.getActiveFilters.projector(
        mockState.commodity,
        mockState.material,
        mockState.size,
        mockState.manufacturer,
        mockState.itemType
      );

      const count = projectsQuery.getActiveFiltersCount.projector(filters);

      expect(count).toBe(6);
    });

    it('should return zero when no active filters are present', () => {
      const filters = projectsQuery.getActiveFilters.projector([], [], [], [], []);
      const count = projectsQuery.getActiveFiltersCount.projector(filters);

      expect(count).toBe(0);
    });
  });
});

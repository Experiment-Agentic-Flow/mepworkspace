import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { getProjectsState, projectsQuery } from './projects.selectors';
import {
  FacetsItem,
  IndustryType,
  Paginated,
  PresetList,
  ProcurementProject,
  PurchaseList,
} from '@hcworkspace/sxmobile/projects/model';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';

describe('Projects Selectors', () => {
  let storeState: {
    projects: SxmobileProjectsState;
  };

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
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
    facets: {
      size: [
        {
          name: '3',
          value: '3',
          count: 1,
        },
        {
          name: '2-1/4 Inch L x 11/16 Inch W',
          value: '2-1/4 Inch L x 11/16 Inch W',
          count: 1,
        },
        {
          name: '250',
          value: '250',
          count: 1,
        },
        {
          name: '1/2 Inch-14 NPSM',
          value: '1/2 Inch-14 NPSM',
          count: 1,
        },
        {
          name: '10',
          value: '10',
          count: 1,
        },
        {
          name: '1/2 Inch',
          value: '1/2 Inch',
          count: 3,
        },
      ],
      material: [
        {
          name: 'Zinc Electroplated Steel',
          value: 'Zinc Electroplated Steel',
          count: 1,
        },
        {
          name: 'PVC',
          value: 'PVC',
          count: 1,
        },
        {
          name: null,
          value: null,
          count: 1,
        },
        {
          name: 'Electro Zinc Plated Steel',
          value: 'Electro Zinc Plated Steel',
          count: 3,
        },
        {
          name: 'Steel',
          value: 'Steel',
          count: 1,
        },
        {
          name: 'Clear Coated High Strength 6061-T6 Aluminum Alloy',
          value: 'Clear Coated High Strength 6061-T6 Aluminum Alloy',
          count: 1,
        },
      ],
      commodity: [
        {
          name: 'Nipples, Bull Plugs, Refinery Plugs',
          value: '111111',
          count: 22,
        },
        {
          name: 'Valves',
          value: '222222',
          count: 333,
        },
        {
          name: 'Pipe & Tube Fittings',
          value: '111111',
          count: 444,
        },
        {
          name: 'Pipe & Tubing',
          value: '111111',
          count: 11,
        },
        {
          name: 'Drainage Specialties',
          value: '111111',
          count: 4,
        },
        {
          name: 'Fasteners & Hardware',
          value: '333333',
          count: 10,
        },
      ],
    },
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
        quickLists: {},
        listProducts: mockProductsResponse,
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
        quickLists: {},
        listProducts: undefined,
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

  it('getListProducts should return the current list of products', () => {
    const result = projectsQuery.getListProducts(storeState);
    expect(result).toEqual(mockProductsResponse);
  });

  it('getListProductsItems should return the current list of products items', () => {
    const result = projectsQuery.getListProductsItems(storeState);
    expect(result).toEqual(mockProductsResponse.items);
  });

  it('getListProductsItemsLength should return the current list of products items length', () => {
    const result = projectsQuery.getListProductsItemsLength(storeState);
    expect(result).toEqual(mockProductsResponse.items.length);
  });

  it('getListProductsFacets should return the current list of products facets', () => {
    const result = projectsQuery.getListProductsFacets(storeState);
    expect(result).toEqual(mockProductsResponse.facets);
  });

  it('getListProductsCommodity should return the current list of products commodity', () => {
    const result = projectsQuery.getListProductsCommodity(storeState);
    const commodity = mockProductsResponse.facets.commodity.map((item: FacetsItem, index: number) => ({
      ...item,
      id: index,
      active: false,
    }));
    expect(result).toEqual(commodity);
  });

  it('getListProductsMaterial should return the current list of products material', () => {
    const result = projectsQuery.getListProductsMaterial(storeState);
    const material = mockProductsResponse.facets.material
      .filter((item: FacetsItem) => item.name)
      .map((item: FacetsItem, index: number) => ({
        ...item,
        id: index,
        active: true,
      }));
    expect(result).toEqual(material);
  });

  it('getListProductsSize should return the current list of products size', () => {
    const result = projectsQuery.getListProductsSize(storeState);
    const size = mockProductsResponse.facets.size
      .filter((item: FacetsItem) => item.name)
      .map((item: FacetsItem, index: number) => ({
        ...item,
        id: index,
        active: true,
      }));
    expect(result).toEqual(size);
  });

  it('getListDropdownButtons should return the current list of products DropdownButtons', () => {
    const result = projectsQuery.getListDropdownButtons(storeState);
    const material = mockProductsResponse.facets.material
      .filter((item: FacetsItem) => item.name)
      .map((item: FacetsItem, index: number) => ({
        ...item,
        id: index,
        active: true,
      }));
    const size = mockProductsResponse.facets.size
      .filter((item: FacetsItem) => item.name)
      .map((item: FacetsItem, index: number) => ({
        ...item,
        id: index,
        active: true,
      }));
    expect(result).toEqual([
      {
        text: 'Material',
        id: 'material',
        items: material,
      },
      {
        text: 'Size',
        id: 'size',
        items: size,
      },
    ]);
  });

  it('getListProductsTotalItems should return the current list of products TotalItems', () => {
    const result = projectsQuery.getListProductsTotalItems(storeState);
    expect(result).toEqual(mockProductsResponse.totalItems);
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

  it('getQuickLists should return the Quick Lists', () => {
    const result = projectsQuery.getQuickLists(storeState);
    expect(result).toEqual({});
  });

  it('getQuickListItemCount should return the Quick List Item Count', () => {
    const quickLists = {
      '1': {
        items: MOCK_PURCHASE_LIST_ITEMS,
      },
    };
    const state = {
      projects: {
        ...storeState.projects,
        quickLists,
      },
    };
    const result = projectsQuery.getQuickListItemCount(state);
    expect(result).toEqual(5);
  });

  it('getQuickListItemCount should return the Quick List Item Count equal to 0 when quickLists is empty', () => {
    const quickLists = {};
    const state = {
      projects: {
        ...storeState.projects,
        quickLists,
      },
    };
    const result = projectsQuery.getQuickListItemCount(state);
    expect(result).toEqual(0);
  });

  it('getQuickListItemCount should return the Quick List Item Count equal to 0 when selectedProject is not defined', () => {
    const state = {
      projects: {
        ...storeState.projects,
        selectedProject: undefined,
      },
    };
    const result = projectsQuery.getQuickListItemCount(state);
    expect(result).toEqual(0);
  });
});

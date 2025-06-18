import { initialState, mapFacets, projectsReducer, SxmobileProjectsState } from './projects.reducer';
import { Action } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import {
  Facets,
  FilterType,
  IndustryType,
  Paginated,
  PresetList,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { MOCK_PURCHASE_LIST_ITEMS, ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { MOCK_FACETS } from '../../../../feature/src/lib/assets/constants/mock-facets.constants';

describe('Projects Reducer', () => {
  const mockBreadcrumbs = [
    {
      id: 'test-id-1',
      name: 'test-name-1',
      path: 'test-path-1',
    },
    {
      id: 'test-id-2',
      name: 'test-name-2',
      path: 'test-path-2',
    },
  ] as Breadcrumb[];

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
      industryType: IndustryType.E,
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

  const mockProjectsResponse = {
    items: mockProjects,
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 10,
  };

  const mockPresetListsResponse = {
    items: mockPresetLists,
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 10,
  };

  const mockPurchaseListsResponse = {
    items: mockPurchaseLists,
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 10,
  };

  const mockEmptyProjectsResponse = {
    items: null,
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 10,
  };

  const mockEmptyResponse = {
    facets: {} as Facets,
    items: null,
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 10,
  };

  const mockProductItem = MOCK_PURCHASE_LIST_ITEMS[0];

  const mockProductsResponse = {
    facets: MOCK_FACETS,
    items: [mockProductItem],
    itemCount: 1,
    totalPages: 1,
    totalItems: 1,
    pageNumber: 1,
    pageSize: 10,
  };

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = projectsReducer(
      {
        projectBreadcrumbs: [],
        projects: {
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
        purchaseLists: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
        },
        selectedProject: null,
        selectedList: null,
        presetListsIndustries: [],
        selectedPresetListsIndustry: null,
        selectedProduct: null,
        products: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
        },
        selectedSortOrder: SortOrder.ASC,
        searchText: null,
        facets: {
          commodity: [],
          material: [],
          size: [],
          manufacturer: [],
          itemType: [],
        },
        filterState: [
          {
            type: null,
            shouldUpdate: null,
          },
          {
            type: null,
            shouldUpdate: null,
          },
          {
            type: null,
            shouldUpdate: null,
          },
          {
            type: null,
            shouldUpdate: null,
          },
          {
            type: null,
            shouldUpdate: null,
          },
        ],
        activeMainRoute: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Set Project Breadcrumbs', () => {
    it('should set project breadcrumbs', () => {
      const action = ProjectsActions.setProjectsBreadcrumbs({
        projectBreadcrumbs: [{ name: 'project', path: '/project' }],
      });

      const result = projectsReducer(initialState, action);

      expect(result.projectBreadcrumbs).toEqual([{ name: 'project', path: '/project' }]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb', () => {
      const action = ProjectsActions.addNewBreadcrumb({
        projectBreadcrumb: { id: 'projects', name: 'projects', path: '/projects' },
      });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = projectsReducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(3);
    });

    it("should not add new breadcrumb if it's already last", () => {
      const action = ProjectsActions.addNewBreadcrumb({
        projectBreadcrumb: { id: 'test-id-2', name: 'test-name-2', path: 'test-path-2' },
      });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = projectsReducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(2);
    });
  });

  describe('Project Breadcrumbs Changed', () => {
    it('should change breadcrumbs', () => {
      const action = ProjectsActions.projectsBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, projectBreadcrumbs: mockBreadcrumbs };
      const result = projectsReducer(originalState, action);

      expect(result.projectBreadcrumbs.length).toEqual(1);
    });
  });

  describe('loadProjectsSuccess', () => {
    [
      {
        value: mockProjectsResponse,
        expected: {
          ...mockProjectsResponse,
          itemCount: 2,
          pageNumber: 1,
          pageSize: 10,
          totalItems: 2,
          totalPages: 1,
        },
      },
    ].forEach((next) => {
      it('should set projects with projects result', () => {
        const action = ProjectsActions.loadProjectsSuccess({
          projects: next.value,
        });

        const newState = projectsReducer(initialState, action);
        expect(newState.projects.itemCount).toEqual(next.expected.itemCount);
        expect(newState.projects.pageNumber).toEqual(next.expected.pageNumber);
        expect(newState.projects.pageSize).toEqual(next.expected.pageSize);
        expect(newState.projects.totalItems).toEqual(next.expected.totalItems);
        expect(newState.projects.totalPages).toEqual(next.expected.totalPages);
      });
    });

    it('should not modify state when projects in action are identical to current state', () => {
      const action = ProjectsActions.loadProjectsSuccess({
        projects: mockProjectsResponse,
      });

      const newState = projectsReducer({ ...initialState, projects: mockProjectsResponse }, action);
      expect(newState.projects.items).toEqual(mockProjectsResponse.items);
      expect(newState.projects.itemCount).toEqual(mockProjectsResponse.itemCount);
      expect(newState.projects.pageNumber).toEqual(mockProjectsResponse.pageNumber);
      expect(newState.projects.pageSize).toEqual(mockProjectsResponse.pageSize);
      expect(newState.projects.totalItems).toEqual(mockProjectsResponse.totalItems);
      expect(newState.projects.totalPages).toEqual(mockProjectsResponse.totalPages);
    });

    it('should override the project in uniqueProjects array to make sure that the project is up to date', () => {
      const action = ProjectsActions.loadProjectsSuccess({
        projects: mockProjectsResponse,
      });

      const response = {
        ...mockProjectsResponse,
        items: [...mockProjectsResponse.items, mockProjects[0]],
      };

      const newState = projectsReducer({ ...initialState, projects: response }, action);
      expect(newState.projects.items).toEqual(mockProjectsResponse.items);
      expect(newState.projects.itemCount).toEqual(mockProjectsResponse.itemCount);
      expect(newState.projects.pageNumber).toEqual(mockProjectsResponse.pageNumber);
      expect(newState.projects.pageSize).toEqual(mockProjectsResponse.pageSize);
      expect(newState.projects.totalItems).toEqual(mockProjectsResponse.totalItems);
      expect(newState.projects.totalPages).toEqual(mockProjectsResponse.totalPages);
    });

    it('should sort projects by startDate, with the newest first', () => {
      const action = ProjectsActions.loadProjectsSuccess({
        projects: mockProjectsResponse,
      });

      const newState = projectsReducer(initialState, action);

      const sortedProjects = [...newState.projects.items];
      sortedProjects.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

      expect(newState.projects.items).toEqual(sortedProjects);
    });

    it('should not add duplicate projects when merging', () => {
      const action = ProjectsActions.loadProjectsSuccess({
        projects: mockProjectsResponse,
      });

      const response = {
        ...mockProjectsResponse,
        items: [...mockProjectsResponse.items, mockProjects[0]],
      };

      const newState = projectsReducer({ ...initialState, projects: response }, action);
      expect(newState.projects.items).toEqual(mockProjectsResponse.items);
    });

    it('should retain existing pagination values if they are not provided in the action', () => {
      const existingState = {
        ...initialState,
        projects: {
          ...initialState.projects,
          itemCount: 5,
          pageNumber: 2,
          pageSize: 20,
          totalItems: 100,
          totalPages: 5,
        },
      };

      const action = ProjectsActions.loadProjectsSuccess({
        projects: {
          items: mockProjectsResponse.items,
        } as any,
      });

      const newState = projectsReducer(existingState, action);

      expect(newState.projects.itemCount).toEqual(existingState.projects.itemCount);
      expect(newState.projects.pageNumber).toEqual(existingState.projects.pageNumber);
      expect(newState.projects.pageSize).toEqual(existingState.projects.pageSize);
      expect(newState.projects.totalItems).toEqual(existingState.projects.totalItems);
      expect(newState.projects.totalPages).toEqual(existingState.projects.totalPages);
    });

    it('should update pagination values if they are provided in the action', () => {
      const existingState = {
        ...initialState,
        projects: {
          ...initialState.projects,
          itemCount: 5,
          pageNumber: 2,
          pageSize: 20,
          totalItems: 100,
          totalPages: 5,
        },
      };

      const action = ProjectsActions.loadProjectsSuccess({
        projects: {
          items: mockProjectsResponse.items,
          itemCount: 10,
          pageNumber: 1,
          pageSize: 50,
          totalItems: 200,
          totalPages: 4,
        },
      });

      const newState = projectsReducer(existingState, action);

      expect(newState.projects.itemCount).toEqual(10);
      expect(newState.projects.pageNumber).toEqual(1);
      expect(newState.projects.pageSize).toEqual(50);
      expect(newState.projects.totalItems).toEqual(200);
      expect(newState.projects.totalPages).toEqual(4);
    });

    it('should load project newItems is empty array', () => {
      const existingState = {
        ...initialState,
        projects: {
          ...initialState.projects,
          itemCount: 5,
          pageNumber: 2,
          pageSize: 20,
          totalItems: 100,
          totalPages: 5,
        },
      };

      const action = ProjectsActions.loadProjectsSuccess({
        projects: {
          items: null,
          itemCount: 10,
          pageNumber: 1,
          pageSize: 50,
          totalItems: 200,
          totalPages: 4,
        },
      });

      const newState = projectsReducer(existingState, action);
      expect(newState.projects.items).toEqual([]);
      expect(newState.projects.itemCount).toEqual(5);
      expect(newState.projects.pageNumber).toEqual(2);
      expect(newState.projects.pageSize).toEqual(20);
      expect(newState.projects.totalItems).toEqual(100);
      expect(newState.projects.totalPages).toEqual(5);
    });
  });

  describe('loadPresetListsSuccess', () => {
    [
      {
        value: mockPresetListsResponse,
        expected: mockPresetListsResponse,
      },
      {
        value: mockEmptyResponse,
        expected: {
          ...mockEmptyResponse,
          items: [],
        },
      },
    ].forEach((next) => {
      it('should set preset lists ', () => {
        const action = ProjectsActions.loadPresetListsSuccess({
          presetLists: next.value,
        });

        const initialStateWithSelection = {
          ...initialState,
          selectedPresetListsIndustry: IndustryType.E,
        };

        const newState = projectsReducer(initialStateWithSelection, action);
        expect(newState.presetLists).toEqual(next.expected);
        expect(newState.selectedPresetListsIndustry).toEqual(IndustryType.E);
      });
    });
  });

  describe('loadPresetListsSuccess with presetListsIndustries', () => {
    const mockPresetListsResponseWithIndustries = {
      items: [
        { id: '1', name: 'Office Supplies', industryType: IndustryType.E },
        { id: '2', name: 'Kitchen Appliances', industryType: IndustryType.P },
      ],
      itemCount: 2,
      totalPages: 1,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 10,
    };

    const mockPresetListsResponseWithPlumbingIndustry = {
      items: [
        { id: '1', name: 'Office Supplies', industryType: IndustryType.P },
        { id: '2', name: 'Kitchen Appliances', industryType: IndustryType.P },
      ],
      itemCount: 2,
      totalPages: 1,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 10,
    };

    const mockInitialStateWithIndustries = {
      ...initialState,
      presetLists: mockPresetListsResponseWithIndustries as Paginated<PresetList>,
      presetListsIndustries: [IndustryType.E],
      selectedPresetListsIndustry: IndustryType.E,
    };

    const mockInitialStateWithEmptyPreset = {
      ...initialState,
      presetLists: null,
    };

    it('should set presetListsIndustries and selectedPresetListsIndustry correctly when multiple industries are present', () => {
      const action = ProjectsActions.loadPresetListsSuccess({
        presetLists: mockPresetListsResponseWithIndustries as Paginated<PresetList>,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.presetLists.items.length).toBe(2);
      expect(newState.presetListsIndustries).toEqual([IndustryType.E, IndustryType.P]);
      expect(newState.selectedPresetListsIndustry).toEqual(IndustryType.E);
    });

    it('should handle Plumbing industry selection correctly', () => {
      const action = ProjectsActions.loadPresetListsSuccess({
        presetLists: mockPresetListsResponseWithPlumbingIndustry as Paginated<PresetList>,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.presetListsIndustries).toEqual([IndustryType.P]);
      expect(newState.selectedPresetListsIndustry).toEqual(IndustryType.P);
    });

    it('should preserve the selectedPresetListsIndustry when industries are unchanged', () => {
      const action = ProjectsActions.loadPresetListsSuccess({
        presetLists: mockPresetListsResponseWithIndustries as Paginated<PresetList>,
      });

      const newState = projectsReducer(mockInitialStateWithIndustries, action);

      expect(newState.selectedPresetListsIndustry).toEqual(IndustryType.E);
    });

    it('should merge preset lists and handle industry type when new lists are loaded', () => {
      const action = ProjectsActions.loadPresetListsSuccess({
        presetLists: mockPresetListsResponseWithIndustries as Paginated<PresetList>,
      });

      const newState = projectsReducer(mockInitialStateWithIndustries, action);

      expect(newState.presetLists.items.length).toBe(2);
      expect(newState.presetListsIndustries).toEqual([IndustryType.E, IndustryType.P]);
      expect(newState.selectedPresetListsIndustry).toEqual(IndustryType.E);
    });

    it('should set empty array since state preset list null', () => {
      const action = ProjectsActions.loadPresetListsSuccess({
        presetLists: mockPresetListsResponseWithIndustries as Paginated<PresetList>,
      });
      const newState = projectsReducer(mockInitialStateWithEmptyPreset, action);
      expect(newState.presetLists.items.length).toBe(2);
    });
  });

  describe('loadPurchaseListsSuccess', () => {
    [
      {
        value: mockPurchaseListsResponse,
        expected: mockPurchaseListsResponse,
      },
      {
        value: mockEmptyResponse,
        expected: {
          ...mockEmptyResponse,
          items: [],
        },
      },
    ].forEach((next) => {
      it('should set purchase lists ', () => {
        const action = ProjectsActions.loadPurchaseListsSuccess({
          purchaseLists: next.value,
        });

        const newState = projectsReducer(initialState, action);
        expect(newState.purchaseLists).toEqual(next.expected);
      });
    });
  });

  describe('loadPurchaseListsSuccess empty purchase list', () => {
    it('purchase list should empty array', () => {
      const action = ProjectsActions.loadPurchaseListsSuccess({
        purchaseLists: mockPurchaseListsResponse,
      });
      const initialStateNew = { ...initialState, purchaseLists: null };
      const newState = projectsReducer(initialStateNew, action);
      expect(newState.purchaseLists).toEqual(mockPurchaseListsResponse);
    });
  });

  describe('Refresh Preset Lists', () => {
    it('should clear list of preset lists when refresh action was called', () => {
      const action = ProjectsActions.refreshPresetLists();

      const result = projectsReducer(
        <SxmobileProjectsState>{
          presetLists: { items: mockPresetLists },
        },
        action
      );

      expect(result.presetLists).toEqual(initialState.presetLists);
    });
  });

  describe('Refresh Purchase Lists', () => {
    it('should clear list of purchase lists when refresh action was called', () => {
      const action = ProjectsActions.refreshPurchaseLists();

      const result = projectsReducer(
        <SxmobileProjectsState>{
          purchaseLists: { items: mockPurchaseLists },
        },
        action
      );

      expect(result.purchaseLists).toEqual(initialState.purchaseLists);
    });
  });

  describe('setSelectedProject', () => {
    it('should set Selected Project', () => {
      const action = ProjectsActions.setSelectedProject({ project: mockProjects[0] });

      const result = projectsReducer(
        <SxmobileProjectsState>{
          selectedProject: mockProjects[0],
        },
        action
      );

      expect(result.selectedProject).toEqual(mockProjects[0]);
    });

    it('it should work correctly when selected project is null', () => {
      const action = ProjectsActions.setSelectedProject({ project: null });

      const result = projectsReducer(
        <SxmobileProjectsState>{
          selectedProject: null,
        },
        action
      );

      expect(result.selectedProject).toBe(null);
    });
  });

  describe('resetSelectedProject', () => {
    it('should reset Selected Project', () => {
      const action = ProjectsActions.resetSelectedProject();

      const result = projectsReducer(
        <SxmobileProjectsState>{
          selectedProject: mockProjects[0],
        },
        action
      );

      expect(result.selectedProject).toEqual(null);
    });
  });

  describe('setSelectedList', () => {
    it('should set Purchase List', () => {
      const action = ProjectsActions.setSelectedList({ list: mockPurchaseLists[0] });

      const result = projectsReducer(
        <SxmobileProjectsState>{
          selectedList: mockPurchaseLists[0],
        },
        action
      );

      expect(result.selectedList).toEqual(mockPurchaseLists[0]);
    });
  });

  describe('changeSelectedIndustry', () => {
    it('should change Selected Industry', () => {
      const action = ProjectsActions.changeSelectedIndustry({ selectedPresetListsIndustry: IndustryType.P });

      const result = projectsReducer(
        <SxmobileProjectsState>{
          selectedPresetListsIndustry: IndustryType.P,
        },
        action
      );

      expect(result.selectedPresetListsIndustry).toEqual(IndustryType.P);
    });
  });

  describe('setSelectedProduct', () => {
    it('should set selected product', () => {
      const action = ProjectsActions.setSelectedProduct({ product: mockProductItem });

      const result = projectsReducer(
        <SxmobileProjectsState>{
          selectedProduct: mockProductItem,
        },
        action
      );

      expect(result.selectedProduct).toEqual(mockProductItem);
    });
  });

  describe('loadProductsSuccess', () => {
    [
      {
        value: mockProductsResponse,
        expected: mockProductsResponse,
      },
      {
        value: mockEmptyResponse,
        expected: {
          ...mockEmptyResponse,
          items: [],
        },
      },
    ].forEach((next) => {
      it('should set products list', () => {
        const action = ProjectsActions.loadProductsSuccess({
          products: next.value,
          mode: SearchLoadTypes.New,
        });

        const newState = projectsReducer(initialState, action);
        expect(newState.products).toEqual(next.value);
      });

      it('should update facets only for filter types not in filterState', () => {
        const initialStateWithFilters = {
          ...initialState,
          filterState: [
            {
              type: FilterType.ItemType,
              shouldUpdate: true,
            },
            {
              type: FilterType.Material,
              shouldUpdate: true,
            },
            {
              type: FilterType.Size,
              shouldUpdate: true,
            },
          ],
          facets: {
            commodity: [],
            material: [],
            size: [],
            manufacturer: [],
            itemType: [],
          },
        };

        const action = ProjectsActions.loadProductsSuccess({
          products: mockProductsResponse,
          mode: SearchLoadTypes.New,
        });

        const newState = projectsReducer(initialStateWithFilters, action);

        expect(newState.facets.material).toEqual([]);
        expect(newState.facets.size).toEqual([]);
      });
    });
  });

  describe('projectsReducer - setup facets on loadProductsSuccess', () => {
    const state = {
      facets: {
        commodity: [],
        material: [],
        size: [],
        manufacturer: [],
        itemType: [],
      },
    };

    const mockProducts = {
      ...mockEmptyResponse,
      items: [mockProductItem],
      facets: {
        commodity: MOCK_FACETS.commodity,
        material: MOCK_FACETS.material,
        size: MOCK_FACETS.size,
        manufacturer: MOCK_FACETS.manufacturer,
        itemType: MOCK_FACETS.itemType,
      },
    };

    it('should load new products and update facets when mode is New', () => {
      const action = ProjectsActions.loadProductsSuccess({
        products: mockProducts,
        mode: SearchLoadTypes.New,
      });

      const newState = projectsReducer({ ...initialState, ...state }, action);

      expect(newState.products.items).toEqual(mockProducts.items);
      expect(newState.facets.commodity).toEqual(mapFacets(mockProducts.facets.commodity, false));
      expect(newState.facets.material).toEqual(mapFacets(mockProducts.facets.material, false));
      expect(newState.facets.size).toEqual(mapFacets(mockProducts.facets.size, false));
    });

    it('should append products to existing items when mode is Next', () => {
      const stateWithExistingItems = {
        ...state,
        products: {
          ...mockProducts,
          items: [{ id: '0', commodityName: 'Wood' }],
        },
      };

      const action = ProjectsActions.loadProductsSuccess({
        products: mockProducts,
        mode: SearchLoadTypes.Next,
      });

      const newState = projectsReducer({ ...initialState, ...stateWithExistingItems }, action);
      expect(newState.products.items).toEqual(mockProducts.items);
    });
  });

  describe('Refresh Projects', () => {
    it('should clear list of products when reset action was called', () => {
      const action = ProjectsActions.refreshProducts();

      const result = projectsReducer(
        <SxmobileProjectsState>{
          products: { items: mockProductsResponse.items },
        },
        action
      );

      expect(result.products).toEqual({
        ...initialState.products,
      });
    });
  });

  describe('mapFacets', () => {
    it('should map facets and add id and active properties', () => {
      const result = mapFacets(MOCK_FACETS.commodity, false);
      const expected = [
        {
          name: 'Nipples, Bull Plugs, Refinery Plugs',
          value: '111111',
          count: 22,
          id: 0,
          active: false,
        },
        {
          name: 'Valves',
          value: '222222',
          count: 333,
          id: 1,
          active: false,
        },
        {
          name: 'Pipe & Tube Fittings',
          value: '111111',
          count: 444,
          id: 2,
          active: false,
        },
        {
          name: 'Pipe & Tubing',
          value: '111111',
          count: 11,
          id: 3,
          active: false,
        },
        {
          name: 'Drainage Specialties',
          value: '111111',
          count: 4,
          id: 4,
          active: false,
        },
        {
          name: 'Fasteners & Hardware',
          value: '333333',
          count: 10,
          id: 5,
          active: false,
        },
      ];
      expect(result).toEqual(expected);
    });

    it('should move facets with null name and value to the end', () => {
      const facets = [
        { name: 'Valid Name', value: 'Valid Value', count: 5 },
        { name: null, value: null, count: 10 },
        { name: 'Another Valid Name', value: 'Another Value', count: 15 },
      ];

      const result = mapFacets(facets, false);

      const expected = [
        { name: 'Not specified', value: null, count: 10, id: 0, active: false },
        { name: 'Valid Name', value: 'Valid Value', count: 5, id: 1, active: false },
        { name: 'Another Valid Name', value: 'Another Value', count: 15, id: 2, active: false },
      ];

      expect(result).toEqual(expected);
    });

    it('should handle multiple facets with null name and value', () => {
      const facets = [
        { name: null, value: null, count: 5 },
        { name: 'Valid Name', value: 'Valid Value', count: 10 },
      ];

      const result = mapFacets(facets, false);

      const expected = [
        { name: 'Not specified', value: null, count: 5, id: 0, active: false },
        { name: 'Valid Name', value: 'Valid Value', count: 10, id: 1, active: false },
      ];

      expect(result).toEqual(expected);
    });
  });

  describe('changeSelectedSortOrder', () => {
    it('should update the selected sort order', () => {
      const selectedSortOrder = SortOrder.DESC;
      const action = ProjectsActions.changeSelectedSortOrder({ selectedSortOrder });
      const state = projectsReducer(initialState, action);

      expect(state.selectedSortOrder).toBe(SortOrder.DESC);
    });
  });

  describe('setSearchText', () => {
    it('should update the search query', () => {
      const searchText = 'Test Query';
      const action = ProjectsActions.setSearchText({ searchText });
      const state = projectsReducer(initialState, action);

      expect(state.searchText).toBe(searchText);
    });
  });

  describe('applyFilterOption', () => {
    it('should update the active state of a facet in a dropdown', () => {
      const initialFacets = {
        ...initialState.facets,
        material: [{ ...MOCK_FACETS.material[0], active: false }],
      };
      const action = ProjectsActions.applyFilterOption({
        items: [{ ...MOCK_FACETS.material[0], active: true }],
        filterType: FilterType.Material,
      });
      const state = projectsReducer({ ...initialState, facets: initialFacets }, action);

      expect(state.facets.material[0].active).toBe(true);
    });

    it('should update the active state of a facet in a dropdown, excludeFilter = false', () => {
      const initialFacets = {
        ...initialState.facets,
        material: [{ ...MOCK_FACETS.material[0], active: false }],
      };
      const action = ProjectsActions.applyFilterOption({
        items: [{ ...MOCK_FACETS.material[0], active: true }],
        filterType: FilterType.Material,
      });

      const defaultFilterStateItem = {
        type: FilterType.Material,
        shouldUpdate: null,
      };
      const initialFilterState = Object.keys(FilterType).map(() => ({ ...defaultFilterStateItem }));
      const mockInitialState = { ...initialState, filterState: initialFilterState };
      const state = projectsReducer({ ...mockInitialState, facets: initialFacets }, action);

      expect(state.facets.material[0].active).toBe(true);
    });

    it('should update filterState with correct priorities when user select filter option and then deselect it', () => {
      const initialFacets = {
        ...initialState.facets,
        material: [{ ...MOCK_FACETS.material[0], active: true }],
      };
      const filterState = [
        {
          type: FilterType.ItemType,
          shouldUpdate: true,
        },
        {
          type: FilterType.Material,
          shouldUpdate: true,
        },
        {
          type: FilterType.Size,
          shouldUpdate: true,
        },
        {
          type: null,
          shouldUpdate: null,
        },
        {
          type: null,
          shouldUpdate: null,
        },
      ];
      const updatedFilterState = [
        {
          type: FilterType.ItemType,
          shouldUpdate: true,
        },
        {
          type: FilterType.Size,
          shouldUpdate: true,
        },
        {
          type: null,
          shouldUpdate: null,
        },
        {
          type: null,
          shouldUpdate: null,
        },
        {
          type: null,
          shouldUpdate: null,
        },
      ];
      const action = ProjectsActions.applyFilterOption({
        items: [{ ...MOCK_FACETS.material[0], active: false }],
        filterType: FilterType.Material,
      });
      const state = projectsReducer({ ...initialState, filterState, facets: initialFacets }, action);

      expect(state.facets.material[0].active).toBe(false);
      expect(state.filterState).toEqual(updatedFilterState);
    });
  });

  describe('applyAllFilterOptions', () => {
    it('should toggle the active state of all facets in a dropdown', () => {
      const action = ProjectsActions.applyAllFilterOptions({
        active: true,
        filterType: FilterType.Material,
      });
      const changedFacets = {
        ...initialState.facets,
        material: [{ ...MOCK_FACETS.material[0], active: true }],
      };
      const state = projectsReducer({ ...initialState, facets: changedFacets }, action);

      expect(state.facets.material[0].active).toBe(true);
    });
  });

  describe('loadProjectByIdSuccess', () => {
    it('should return success action after getting project id', () => {
      const action = ProjectsActions.loadProjectByIdSuccess({
        project: mockProjects[0],
      });

      const state = projectsReducer({ ...initialState, selectedProject: mockProjects[0] }, action);

      expect(state.selectedProject).toEqual(mockProjects[0]);
    });
  });

  describe('Refresh facets', () => {
    it('should clear facets when refresh action was called', () => {
      const action = ProjectsActions.refreshFacets();

      const result = projectsReducer(
        <SxmobileProjectsState>{
          facets: MOCK_FACETS,
        },
        action
      );

      expect(result.facets).toEqual(initialState.facets);
    });
  });

  describe('Clear All Filters', () => {
    it('should clear all selected filters when "Clear All Filters" action was called', () => {
      const currentState = {
        ...initialState,
        facets: {
          commodity: [
            { id: 1, name: 'Commodity 1', active: true },
            { id: 2, name: 'Commodity 2', active: false },
          ],
          material: [
            { id: 1, name: 'Material 1', active: false },
            { id: 2, name: 'Material 2', active: true },
          ],
          size: [
            { id: 1, name: 'Size 1', active: false },
            { id: 2, name: 'Size 2', active: true },
          ],
          manufacturer: [
            { id: 1, name: 'Manufacturer 1', active: true },
            { id: 2, name: 'Manufacturer 2', active: false },
          ],
          itemType: [
            { id: 1, name: 'Item Type 1', active: true },
            { id: 2, name: 'Item Type 2', active: false },
          ],
        },
      } as any;

      const action = ProjectsActions.clearAllFilters();
      const newState = projectsReducer(currentState, action);

      expect(newState.facets.commodity).toEqual([
        { id: 1, name: 'Commodity 1', active: false },
        { id: 2, name: 'Commodity 2', active: false },
      ]);
      expect(newState.facets.material).toEqual([
        { id: 1, name: 'Material 1', active: false },
        { id: 2, name: 'Material 2', active: false },
      ]);
      expect(newState.facets.size).toEqual([
        { id: 1, name: 'Size 1', active: false },
        { id: 2, name: 'Size 2', active: false },
      ]);

      expect(newState.facets.manufacturer).toEqual([
        { id: 1, name: 'Manufacturer 1', active: false },
        { id: 2, name: 'Manufacturer 2', active: false },
      ]);

      expect(newState.facets.itemType).toEqual([
        { id: 1, name: 'Item Type 1', active: false },
        { id: 2, name: 'Item Type 2', active: false },
      ]);
    });
  });

  describe('Set Active Main Route', () => {
    it('should set active main route when setActiveMainRoute was called', () => {
      const activeMainRoute = 'test';

      const action = ProjectsActions.setActiveMainRoute({ activeMainRoute: activeMainRoute });

      const newState = projectsReducer({ ...initialState }, action);

      expect(newState.activeMainRoute).toEqual(activeMainRoute);
    });
  });

  describe('Reset Search Text', () => {
    it('should reset search text when resetSearchText was called', () => {
      const currentState = {
        ...initialState,
        searchText: 'test',
      } as any;

      const action = ProjectsActions.resetSearchText();
      const newState = projectsReducer(currentState, action);

      expect(newState.searchText).toBe(null);
    });
  });

  describe('updateProjectsState', () => {
    const mockRestoredState = {
      ...initialState,
      searchText: 'test',
    };
    it('should update the state with the restored state', () => {
      const action = ProjectsActions.updateProjectsState({
        restoredState: mockRestoredState,
      });

      const newState = projectsReducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        ...mockRestoredState,
      });
    });

    it('should correctly override only the parts of state provided in the restored state', () => {
      const action = ProjectsActions.updateProjectsState({
        restoredState: {
          ...initialState,
          projects: mockProjectsResponse,
        },
      });

      const newState = projectsReducer(initialState, action);

      expect(newState.projects).toEqual(mockProjectsResponse);
      expect(newState.presetLists).toEqual(initialState.presetLists);
    });

    it('should not modify state if restoredState is empty', () => {
      const action = ProjectsActions.updateProjectsState({
        restoredState: {
          ...initialState,
        },
      });

      const newState = projectsReducer(initialState, action);

      expect(newState).toEqual(initialState);
    });
  });

  describe('updateChildFiltersSuccess', () => {
    it('should update facets with new values', () => {
      const initialStateNew = {
        ...initialState,
        facets: {
          commodity: MOCK_FACETS.commodity,
          material: MOCK_FACETS.material,
          size: MOCK_FACETS.size,
          manufacturer: MOCK_FACETS.manufacturer,
          itemType: MOCK_FACETS.itemType,
        },
      };

      const action = ProjectsActions.updateChildFiltersSuccess({
        products: mockProductsResponse,
        filterType: FilterType.Commodity,
      });

      const newState = projectsReducer(initialStateNew, action);
      expect(newState.facets.size).toEqual(MOCK_FACETS.size);
    });

    it('should update facets with new values and retain active status', () => {
      const mockCommodityActive = [
        {
          name: 'Nipples, Bull Plugs, Refinery Plugs',
          value: '111111',
          count: 22,
          active: true,
        },
      ];

      const mockProductsResponseChanges = {
        facets: {
          commodity: mockCommodityActive,
          material: MOCK_FACETS.material,
          size: MOCK_FACETS.size,
          manufacturer: MOCK_FACETS.manufacturer,
          itemType: MOCK_FACETS.itemType,
        },
        ...mockProductsResponse,
      };

      const initialStateNew = {
        ...initialState,
        facets: {
          commodity: mockCommodityActive,
          material: MOCK_FACETS.material,
          size: MOCK_FACETS.size,
          manufacturer: MOCK_FACETS.manufacturer,
          itemType: MOCK_FACETS.itemType,
        },
      };

      const action = ProjectsActions.updateChildFiltersSuccess({
        products: mockProductsResponseChanges,
        filterType: FilterType.Commodity,
      });

      const newState = projectsReducer(initialStateNew, action);
      expect(newState.facets.size).toEqual(MOCK_FACETS.size);
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = ProjectsActions.resetState();
      const result = projectsReducer(initialState, action);
      expect(result).toEqual(expectedResult);
    });
  });
});

import {
  initialState,
  mapFacets,
  projectsReducer,
  SxmobileProjectsState,
} from '@hcworkspace/sxmobile/projects/data-access';
import { Action } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import {
  FacetsItem,
  IndustryType,
  Paginated,
  PresetList,
  ProcurementProject,
  PurchaseList,
  QuantityUom,
  RequisitionDetails,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { CUSTOM_ITEM, MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';
import { MOCK_FACETS } from '../../../../feature/src/lib/assets/constants/mock-facets.constants';
import { mockRequisitions } from '../../../../feature/src/lib/assets/constants/mock-requisition-items.const';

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
        quickLists: {},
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
        expected: mockProjectsResponse,
      },
      {
        value: mockEmptyProjectsResponse,
        expected: {
          ...mockEmptyProjectsResponse,
          items: [],
        },
      },
    ].forEach((next) => {
      it('should set projects with projects result', () => {
        const action = ProjectsActions.loadProjectsSuccess({
          projects: next.value,
        });

        const newState = projectsReducer(initialState, action);
        expect(newState.projects).toEqual(next.expected);
      });
    });

    it('should not modify state when projects in action are identical to current state', () => {
      const action = ProjectsActions.loadProjectsSuccess({
        projects: mockProjectsResponse,
      });

      const newState = projectsReducer({ ...initialState, projects: mockProjectsResponse }, action);
      expect(newState.projects).toEqual(mockProjectsResponse);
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
      expect(newState.projects).toEqual(mockProjectsResponse);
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

        const newState = projectsReducer(initialState, action);
        expect(newState.presetLists).toEqual(next.expected);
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

      expect(newState.presetLists.items.length).toBe(4);
      expect(newState.presetListsIndustries).toEqual([IndustryType.E, IndustryType.P]);
      expect(newState.selectedPresetListsIndustry).toEqual(IndustryType.E);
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

  describe('Projects Reducer - QuickList Actions', () => {
    const mockProjectId = '1';
    const mockProductItem = { id: 'p1', name: 'Product 1' };

    describe('addToQuickList', () => {
      it('should add a product to the quick list with default quantity and quantityUom', () => {
        const action = ProjectsActions.addToQuickList({
          projectId: mockProjectId,
          productItem: mockProductItem,
        });

        const result = projectsReducer(initialState, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, quantity: 1, quantityUom: QuantityUom.EA }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should add a product to the quick list with productItem quantity and quantityUom', () => {
        const action = ProjectsActions.addToQuickList({
          projectId: mockProjectId,
          productItem: {
            ...mockProductItem,
            quantity: 500,
            quantityUom: QuantityUom.FT,
          },
        });

        const result = projectsReducer(initialState, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, quantity: 500, quantityUom: QuantityUom.FT }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should add another product to an existing project in the quick list', () => {
        const state: SxmobileProjectsState = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1, quantityUom: QuantityUom.EA }],
            },
          },
        };

        const newProductItem = { id: 'p1', name: 'Product 1' };
        const action = ProjectsActions.addToQuickList({
          projectId: mockProjectId,
          productItem: newProductItem,
        });

        const result = projectsReducer(state, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [
              { ...mockProductItem, quantity: 1, quantityUom: QuantityUom.EA },
              {
                ...mockProductItem,
                quantity: 1,
                quantityUom: QuantityUom.EA,
              },
            ],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });
    });

    describe('removeFromQuickList', () => {
      it('should remove a product from the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const action = ProjectsActions.removeFromQuickList({
          projectId: mockProjectId,
          productId: mockProductItem.id,
        });

        const result = projectsReducer(initialStateWithProduct, action);
        const expectedQuickList = {};

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should not remove anything if the product is not in the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const nonExistingProductItem = { id: 'non-existing', name: 'Non-existing product' };
        const action = ProjectsActions.removeFromQuickList({
          projectId: mockProjectId,
          productId: nonExistingProductItem.id,
        });

        const result = projectsReducer(initialStateWithProduct, action);

        expect(result.quickLists).toEqual(initialStateWithProduct.quickLists);
      });
    });

    describe('changeProductQuantity', () => {
      it('should change the quantity of a product in the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const newQuantity = 5;
        const action = ProjectsActions.changeProductQuantity({
          projectId: mockProjectId,
          productId: mockProductItem.id,
          quantity: newQuantity,
        });

        const result = projectsReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, quantity: newQuantity }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });

      it('should not change anything if the product is not in the quick list', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, quantity: 1 }],
            },
          },
        };

        const nonExistingProductItem = { id: 'non-existing', name: 'Non-existing product' };
        const newQuantity = 5;
        const action = ProjectsActions.changeProductQuantity({
          projectId: mockProjectId,
          productId: nonExistingProductItem.id,
          quantity: newQuantity,
        });

        const result = projectsReducer(initialStateWithProduct, action);

        expect(result.quickLists).toEqual(initialStateWithProduct.quickLists);
      });
    });

    describe('addQuickListItemComment', () => {
      it('should add a comment of the product', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem, comment: 'comment' }],
            },
          },
        };

        const action = ProjectsActions.addQuickListItemComment({
          projectId: mockProjectId,
          productItem: mockProductItem,
          comment: 'comment',
        });

        const result = projectsReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem, comment: 'comment' }],
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });
    });

    describe('updateQuickListComment', () => {
      it('should add a comment of the quickList', () => {
        const initialStateWithProduct = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem }],
              comment: 'comment',
            },
          },
        };

        const action = ProjectsActions.updateQuickListComment({
          projectId: mockProjectId,
          comment: 'comment',
        });

        const result = projectsReducer(initialStateWithProduct, action);
        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            comment: 'comment',
          },
        };

        expect(result.quickLists).toEqual(expectedQuickList);
      });
    });

    describe('updateQuickListDate', () => {
      it('should handle case where quickLists is undefined and add a new date entry', () => {
        const timestamp = new Date().getTime();

        const initialStateWithoutQuickLists = {
          ...initialState,
          quickLists: undefined,
        };

        const action = ProjectsActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = projectsReducer(initialStateWithoutQuickLists, action);

        const expectedQuickList = [];

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList);
      });

      it('should create an empty array for items if quickList entry exists without items', () => {
        const timestamp = new Date().getTime();

        const initialStateWithEmptyQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
              date: null,
            },
          },
        };

        const action = ProjectsActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = projectsReducer(initialStateWithEmptyQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
            date: timestamp,
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });

      it('should update an existing quickList entry with a new date', () => {
        const timestamp = new Date().getTime();

        const initialStateWithExistingQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem }],
              date: null,
            },
          },
        };

        const action = ProjectsActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = projectsReducer(initialStateWithExistingQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            date: timestamp,
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });

      it('should create an empty quickList if no entry exists for the projectId', () => {
        const timestamp = new Date().getTime();

        const initialStateWithoutProject = {
          ...initialState,
          quickLists: {},
        };

        const action = ProjectsActions.updateQuickListDate({
          projectId: mockProjectId,
          date: timestamp,
        });

        const result = projectsReducer(initialStateWithoutProject, action);

        const expectedQuickList = [];

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList);
      });
    });

    describe('updateQuickListDeliveryAddress', () => {
      it('should handle case where quickLists is undefined and add a new address entry', () => {
        const initialStateWithoutQuickLists = {
          ...initialState,
          quickLists: undefined,
        };

        const action = ProjectsActions.updateQuickListDeliveryAddress({
          projectId: mockProjectId,
          address: 'address 1',
        });

        const result = projectsReducer(initialStateWithoutQuickLists, action);

        const expectedQuickList = [];

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList);
      });

      it('should create an empty array for items if quickList entry exists without items', () => {
        const initialStateWithEmptyQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [],
              address: null,
            },
          },
        };

        const action = ProjectsActions.updateQuickListDeliveryAddress({
          projectId: mockProjectId,
          address: 'address 1',
        });

        const result = projectsReducer(initialStateWithEmptyQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [],
            address: 'address 1',
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });

      it('should update an existing quickList entry with a new address value', () => {
        const initialStateWithExistingQuickList = {
          ...initialState,
          quickLists: {
            [mockProjectId]: {
              items: [{ ...mockProductItem }],
              address: 'address 1',
            },
          },
        };

        const action = ProjectsActions.updateQuickListDeliveryAddress({
          projectId: mockProjectId,
          address: 'address 2',
        });

        const result = projectsReducer(initialStateWithExistingQuickList, action);

        const expectedQuickList = {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            address: 'address 2',
          },
        };

        expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
      });
    });
  });

  describe('submitQuickList', () => {
    it('should handle case where quickLists is undefined and add a new date entry', () => {
      const mockProjectId = '1';
      const initialStateWithoutQuickLists = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
          },
        },
      };

      const action = ProjectsActions.submitQuickListSuccess({
        projectId: mockProjectId,
      });

      const result = projectsReducer(initialStateWithoutQuickLists, action);

      const expectedQuickList = {};

      expect(result.quickLists).toEqual(expectedQuickList);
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
          updateFacets: {
            updateCommodity: true,
            updateMaterial: true,
            updateSize: true,
          }
        });

        const newState = projectsReducer(initialState, action);
        expect(newState.products).toEqual(next.expected);
      });
    });
  });

  describe('projectsReducer - setup facets on loadProductsSuccess', () => {
    const state = {
      facets: {
        commodity: [],
        material: [],
        size: [],
      },
    };

    const mockProducts = {
      ...mockEmptyResponse,
      items: [mockProductItem],
      facets: {
        commodity: MOCK_FACETS.commodity,
        material: MOCK_FACETS.material,
        size: MOCK_FACETS.size,
      },
    };

    const mockFacetsUpdate = {
      updateCommodity: true,
      updateMaterial: true,
      updateSize: false,
    };

    it('should load new products and update facets when mode is New', () => {
      const action = ProjectsActions.loadProductsSuccess({
        products: mockProducts,
        mode: SearchLoadTypes.New,
        updateFacets: mockFacetsUpdate,
      });

      const newState = projectsReducer({...initialState, ...state}, action);

      expect(newState.products.items).toEqual(mockProducts.items);
      expect(newState.facets.commodity).toEqual(
        mapFacets(mockProducts.facets.commodity, false)
      );
      expect(newState.facets.material).toEqual(
        mapFacets(mockProducts.facets.material, true)
      );
      expect(newState.facets.size).toEqual(state.facets.size);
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
        updateFacets: mockFacetsUpdate,
      });

      const newState = projectsReducer({...initialState, ...stateWithExistingItems}, action);

      expect(newState.products.items).toEqual([
        { id: '0', commodityName: 'Wood' },
        ...mockProducts.items,
      ]);
    });

    it('should retain existing facets when updateFacets flags are false', () => {
      const action = ProjectsActions.loadProductsSuccess({
        products: mockProducts,
        mode: SearchLoadTypes.New,
        updateFacets: {
          updateCommodity: false,
          updateMaterial: false,
          updateSize: false,
        },
      });

      const newState = projectsReducer({...initialState, ...state}, action);

      expect(newState.facets.commodity).toEqual(state.facets.commodity);
      expect(newState.facets.material).toEqual(state.facets.material);
      expect(newState.facets.size).toEqual(state.facets.size);
    });

    it('should maintain active status of existing commodities when updating', () => {
      const stateWithActiveCommodities = {
        ...state,
        facets: {
          commodity: MOCK_FACETS.commodity,
          material: MOCK_FACETS.material,
          size: MOCK_FACETS.size,
        },
      };

      const action = ProjectsActions.loadProductsSuccess({
        products: mockProducts,
        mode: SearchLoadTypes.New,
        updateFacets: {
          updateCommodity: true,
          updateMaterial: false,
          updateSize: false,
        },
      });

      const newState = projectsReducer({...initialState, ...stateWithActiveCommodities}, action);

      expect(newState.facets.commodity).toEqual(
        mapFacets(mockProducts.facets.commodity, false).map((item) => ({
          ...item,
          active: item.name === 'Steel',
        }))
      );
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

  describe('updateCustomQuickListItemName', () => {
    const mockProjectId = '1';

    it('should add a comment of the product', () => {
      const initialStateWithProduct = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [{ ...CUSTOM_ITEM }],
          },
        },
      };

      const action = ProjectsActions.updateCustomQuickListItemName({
        projectId: mockProjectId,
        productItem: CUSTOM_ITEM,
        name: 'name',
      });

      const result = projectsReducer(initialStateWithProduct, action);
      const expectedQuickList = {
        [mockProjectId]: {
          items: [{ ...CUSTOM_ITEM, productName: 'name' }],
        },
      };

      expect(result.quickLists).toEqual(expectedQuickList);
    });
  });

  describe('mapFacets', () => {
    it('should map facets and add id and active properties', () => {
      const result = mapFacets(MOCK_FACETS.commodity, false);

      expect(result).toEqual(
        MOCK_FACETS.commodity.map((item, i) => ({
          ...item,
          id: i,
          active: false,
        }))
      );
    });

    it('should filter out facets without a name', () => {
      const result = mapFacets(MOCK_FACETS.material, true);

      expect(result).toEqual(
        MOCK_FACETS.material
          .filter((item: FacetsItem) => item.name)
          .map((item, i) => ({
            ...item,
            id: i,
            active: true,
          }))
      );
      expect(result.length).toBe(5);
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

  describe('setCommodityActive', () => {
    it('should update the active state of a commodity filter', () => {
      const initialFacets = {
        ...initialState.facets,
        commodity: [{ ...MOCK_FACETS.commodity[0], active: false }],
      };
      const action = ProjectsActions.setCommodityActive({
        commodityFilter: MOCK_FACETS.commodity[0].value,
        active: true,
      });
      const state = projectsReducer({ ...initialState, facets: initialFacets }, action);

      expect(state.facets.commodity[0].active).toBe(true);
    });
  });

  describe('applyDropdownFilter', () => {
    it('should update the active state of a facet in a dropdown', () => {
      const initialFacets = {
        ...initialState.facets,
        material: [{ ...MOCK_FACETS.material[0], active: false }],
      };
      const action = ProjectsActions.applyDropdownFilter({
        item: { ...MOCK_FACETS.material[0], active: true },
        dropdownId: 'material',
      });
      const state = projectsReducer({ ...initialState, facets: initialFacets }, action);

      expect(state.facets.material[0].active).toBe(true);
    });
  });

  describe('toggleDropdownOptions', () => {
    it('should toggle the active state of all facets in a dropdown', () => {
      const action = ProjectsActions.toggleDropdownOptions({
        active: true,
        dropdownId: 'material',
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

  describe('loadRequisitionsSuccess', () => {
    it('should return success action after getting requisitions', () => {
      const mockedRequisitions = {
        items: [...mockRequisitions],
        itemCount: 3,
        totalPages: 0,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = ProjectsActions.loadRequisitionsSuccess({
        requisitions: mockedRequisitions,
      });

      const state = projectsReducer({ ...initialState, requisitions: { ...mockedRequisitions } }, action);

      expect(state.requisitions).toEqual(mockedRequisitions);
    });

    it('should set an empty items array if requisitions items are undefined', () => {
      const mockedRequisitions = {
        items: undefined,
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 25,
      } as Paginated<RequisitionDetails>;

      const action = ProjectsActions.loadRequisitionsSuccess({
        requisitions: mockedRequisitions,
      });

      const expectedRequisitions = {
        ...mockedRequisitions,
        items: [],
      };

      const state = projectsReducer(initialState, action);

      expect(state.requisitions).toEqual(expectedRequisitions);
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

  describe('updateRequisitionName', () => {
    const mockProjectId = '1';

    it('should update an existing quickList entry with a new name value', () => {
      const initialStateWithExistingQuickList = {
        ...initialState,
        quickLists: {
          [mockProjectId]: {
            items: [{ ...mockProductItem }],
            name: 'test name',
          },
        },
      };

      const action = ProjectsActions.updateRequisitionName({
        projectId: mockProjectId,
        name: 'test name',
      });

      const result = projectsReducer(initialStateWithExistingQuickList, action);

      const expectedQuickList = {
        [mockProjectId]: {
          items: [{ ...mockProductItem }],
          name: 'test name',
        },
      };

      expect(result.quickLists[mockProjectId]).toEqual(expectedQuickList[mockProjectId]);
    });
  });
});

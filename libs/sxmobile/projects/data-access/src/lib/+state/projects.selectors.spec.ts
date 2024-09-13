import { PROJECTS_FEATURE_KEY, SxmobileProjectsState } from './projects.reducer';
import { getProjectsState, projectsQuery } from './projects.selectors';
import { Paginated, PresetList, ProcurementProject, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { DistributorIndustry } from '@hcworkspace/shared/content/distributor/management/model';
import { MOCK_PURCHASE_LIST_ITEMS } from '../../../../feature/src/lib/assets/constants/purchase-list-items.constants';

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

  beforeEach(() => {
    storeState = {
      projects: {
        projectBreadcrumbs: [],
        projects: { items: mockProjects } as Paginated<ProcurementProject>,
        purchaseLists: { items: mockPurchaseLists } as Paginated<PurchaseList>,
        presetListsIndustries: [DistributorIndustry.E, DistributorIndustry.P],
        selectedPresetListsIndustry: DistributorIndustry.E,
        presetLists: { items: mockPresetLists } as Paginated<PresetList>,
        selectedProject: mockProjects[0],
        selectedPurchaseList: mockPurchaseLists[0],
        selectedProduct: mockProductItem,
        quickLists: {}
      },
    };
  });

  describe('getProjectsState', () => {
    it('should select the feature state', () => {
      const mockProjectsState: SxmobileProjectsState = {
        projectBreadcrumbs: [],
        projects: { items: mockProjects } as Paginated<ProcurementProject>,
        purchaseLists: { items: mockPurchaseLists } as Paginated<PurchaseList>,
        presetListsIndustries: [DistributorIndustry.E, DistributorIndustry.P],
        selectedPresetListsIndustry: DistributorIndustry.E,
        presetLists: { items: mockPresetLists } as Paginated<PresetList>,
        selectedProject: undefined,
        selectedPurchaseList: undefined,
        selectedProduct: mockProductItem,
        quickLists: {}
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

  it('getSelectedProject should return the selected project', () => {
    const result = projectsQuery.getSelectedProject(storeState);
    expect(result).toEqual(mockProjects[0]);
  });

  it('getSelectedPurchaseList should return the selected Purchase List', () => {
    const result = projectsQuery.getSelectedPurchaseList(storeState);
    expect(result).toEqual(mockPurchaseLists[0]);
  });

  it('getSelectedProduct should return the selected product', () => {
    const result = projectsQuery.getSelectedProduct(storeState);
    expect(result).toEqual(mockProductItem);
  });

  it('getPresetListsIndustries should return the Preset Lists Industries', () => {
    const result = projectsQuery.getPresetListsIndustries(storeState);
    expect(result).toEqual([DistributorIndustry.E, DistributorIndustry.P]);
  });

  it('getSelectedPresetListsIndustry should return the Selected Preset Lists Industry', () => {
    const result = projectsQuery.getSelectedPresetListsIndustry(storeState);
    expect(result).toEqual(DistributorIndustry.E);
  });

  it('getQuickLists should return the Quick Lists', () => {
    const result = projectsQuery.getQuickLists(storeState);
    expect(result).toEqual({});
  });

  it('getQuickListItemCount should return the Quick List Item Count', () => {
    const quickLists = {
      '1': {
        items: MOCK_PURCHASE_LIST_ITEMS
      }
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
        selectedProject: undefined
      },
    };
    const result = projectsQuery.getQuickListItemCount(state);
    expect(result).toEqual(0);
  });
});

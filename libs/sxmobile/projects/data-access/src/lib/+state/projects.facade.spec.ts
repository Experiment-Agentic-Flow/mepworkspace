import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ProjectsActions from './projects.actions';
import {
  CreateRequisitionRequest,
  FacetsItem,
  IndustryType,
  ProcurementProject,
  PurchaseList,
  RequisitionStatuses,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { CUSTOM_ITEM, MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;
  let projectsFacade: SxmobileProjectsFacade;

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

  const mockRequisitionPayload: CreateRequisitionRequest = {
    projectId: '1',
    requisitionName: 'test requisition name',
    items: MOCK_PURCHASE_LIST_ITEMS,
    needByDate: new Date().toISOString(),
    comment: 'test comment',
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [SxmobileProjectsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
    projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });

  it('loadProjects should dispatch a loadProjects action', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.loadProjects(1, 1);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));
  });

  describe('setProjectBreadcrumbs', () => {
    it('should dispatch an action to set projects breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.setProjectBreadcrumbs([{ name: 'project', path: '/project' }]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ProjectsActions.setProjectsBreadcrumbs({ projectBreadcrumbs: [{ name: 'project', path: '/project' }] })
      );
    });
  });

  describe('addNewBreadcrumb', () => {
    it('should dispatch an action to add new breadcrumb', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');
      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.addNewBreadcrumb({ name: 'projects', path: '/projects' });

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ProjectsActions.addNewBreadcrumb({ projectBreadcrumb: { name: 'projects', path: '/projects' } })
      );
    });
  });

  describe('projectBreadcrumbsChanged', () => {
    it('should dispatch an action to change breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.projectBreadcrumbsChanged(2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.projectsBreadcrumbsChanged({ index: 2 }));
    });
  });

  describe('refreshPresetLists', () => {
    it('should dispatch an action to refresh preset lists from state', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.refreshPresetLists();

      expect(dispatchSpy).toHaveBeenCalledWith(ProjectsActions.refreshPresetLists());
    });
  });

  describe('refreshPurchaseLists', () => {
    it('should dispatch an action to refresh purchase lists from state', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.refreshPurchaseLists();

      expect(dispatchSpy).toHaveBeenCalledWith(ProjectsActions.refreshPurchaseLists());
    });
  });

  describe('loadPresetLists', () => {
    it('should dispatch a loadPresetLists action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.loadPresetLists(1, 1);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadPresetLists({ pageNumber: 1, pageSize: 1 }));
    });
  });

  describe('loadPurchaseLists', () => {
    it('should dispatch a loadPurchaseLists action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.loadPurchaseLists(1, 1);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadPurchaseLists({ pageNumber: 1, pageSize: 1 }));
    });
  });

  describe('setSelectedProject', () => {
    it('should dispatch a setSelectedProject action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setSelectedProject(mockProjects[0]);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setSelectedProject({ project: mockProjects[0] }));
    });
  });

  describe('resetSelectedProject', () => {
    it('should dispatch a resetSelectedProject action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.resetSelectedProject();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.resetSelectedProject());
    });
  });

  describe('setActiveMainRoute', () => {
    it('should dispatch a setActiveMainRoute action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setActiveMainRoute('projects');

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setActiveMainRoute({ activeMainRoute: 'projects' }));
    });
  });

  describe('setActiveQuickList', () => {
    it('should dispatch a setActiveQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setActiveQuickList('123');

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setActiveQuickList({ activeQuickList: '123' }));
    });
  });

  describe('changeSelectedSortOrder', () => {
    it('should dispatch a changeSelectedSortOrder action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.changeSelectedSortOrder(SortOrder.DESC);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.changeSelectedSortOrder({ selectedSortOrder: SortOrder.DESC })
      );
    });
  });

  describe('setSearchText', () => {
    it('should dispatch a setSearchText action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setSearchText('test');

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setSearchText({ searchText: 'test' }));
    });
  });

  describe('setCommodityActive', () => {
    it('should dispatch a setCommodityActive action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setCommodityActive('test', true);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.setCommodityActive({ commodityFilter: 'test', active: true })
      );
    });
  });

  describe('setupProductsFacets', () => {
    it('should dispatch a setupProductsFacets action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setupProductsFacets(false);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setupProductsFacets({triggeredBySearch: false}));
    });
  });

  describe('refreshFacets', () => {
    it('should dispatch a refreshFacets action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.refreshFacets();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.refreshFacets());
    });
  });

  describe('resetActiveQuickList', () => {
    it('should dispatch a resetActiveQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.resetActiveQuickList();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.resetActiveQuickList());
    });
  });

  describe('applyDropdownFilter', () => {
    it('should dispatch a applyDropdownFilter action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const facetsItem: FacetsItem = {
        count: 2,
        name: 'Wire, Cord & Cable',
        value: 'Wire, Cord & Cable',
        id: 0,
        active: false,
      };
      projectsFacade.applyDropdownFilter(facetsItem, 'material');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.applyDropdownFilter({ item: facetsItem, dropdownId: 'material' })
      );
    });
  });

  describe('setSelectedList', () => {
    it('should dispatch a setSelectedList action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setSelectedList(mockPurchaseLists[0]);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setSelectedList({ list: mockPurchaseLists[0] }));
    });
  });

  describe('setSelectedProduct', () => {
    it('should dispatch a setSelectedProduct action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.setSelectedProduct(MOCK_PURCHASE_LIST_ITEMS[0]);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.setSelectedProduct({ product: MOCK_PURCHASE_LIST_ITEMS[0] })
      );
    });
  });

  describe('changeSelectedIndustry', () => {
    it('should dispatch a changeSelectedIndustry action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.changeSelectedIndustry(IndustryType.P);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.changeSelectedIndustry({ selectedPresetListsIndustry: IndustryType.P })
      );
    });
  });

  describe('addToQuickList', () => {
    it('should dispatch a addToQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.addToQuickList('projectId', MOCK_PURCHASE_LIST_ITEMS[0]);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.addToQuickList({ projectId: 'projectId', productItem: MOCK_PURCHASE_LIST_ITEMS[0] })
      );
    });
  });

  describe('removeFromQuickList', () => {
    it('should dispatch a removeFromQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.removeFromQuickList('projectId', MOCK_PURCHASE_LIST_ITEMS[0].id);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.removeFromQuickList({ projectId: 'projectId', productId: MOCK_PURCHASE_LIST_ITEMS[0].id })
      );
    });
  });

  describe('changeProductQuantity', () => {
    it('should dispatch a changeProductQuantity action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.changeProductQuantity('projectId', MOCK_PURCHASE_LIST_ITEMS[0].id, 2);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.changeProductQuantity({
          projectId: 'projectId',
          productId: MOCK_PURCHASE_LIST_ITEMS[0].id,
          quantity: 2,
        })
      );
    });
  });

  describe('addQuickListItemComment', () => {
    it('should dispatch a addQuickListItemComment action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.addQuickListItemComment('projectId', MOCK_PURCHASE_LIST_ITEMS[0], 'test comment');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.addQuickListItemComment({
          projectId: 'projectId',
          productItem: MOCK_PURCHASE_LIST_ITEMS[0],
          comment: 'test comment',
        })
      );
    });
  });

  describe('updateQuickListComment', () => {
    it('should dispatch a updateQuickListComment action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.updateQuickListComment('projectId', 'test comment');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.updateQuickListComment({
          projectId: 'projectId',
          comment: 'test comment',
        })
      );
    });
  });

  describe('updateQuickListDate', () => {
    it('should dispatch a updateQuickListDate action', () => {
      const timestamp = new Date().getTime();
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.updateQuickListDate('projectId', timestamp);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.updateQuickListDate({
          projectId: 'projectId',
          date: timestamp,
        })
      );
    });
  });

  describe('updateQuickListItemName', () => {
    it('should dispatch a updateQuickListItemName action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.updateCustomQuickListItemName('projectId', CUSTOM_ITEM, 'name');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.updateCustomQuickListItemName({
          projectId: 'projectId',
          productItem: CUSTOM_ITEM,
          name: 'name',
        })
      );
    });
  });

  describe('submitQuickList', () => {
    it('should dispatch a submitQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.submitQuickList(mockRequisitionPayload);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.submitQuickList({
          requisitionPayload: mockRequisitionPayload,
        })
      );
    });
  });

  describe('updateQuickListDeliveryAddress', () => {
    it('should dispatch a updateQuickListDeliveryAddress action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      const mockAddress = 'address';

      projectsFacade.updateQuickListDeliveryAddress('projectId', mockAddress);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.updateQuickListDeliveryAddress({
          projectId: 'projectId',
          address: mockAddress,
        })
      );
    });
  });

  describe('loadRequisitions', () => {
    it('should dispatch a loadRequisitions action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.loadRequisitions(RequisitionStatuses.Rejected, 1, 1);

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.loadRequisitions({
          status: RequisitionStatuses.Rejected,
          pageSize: 1,
          pageNumber: 1,
        })
      );
    });
  });

  describe('toggleDropdownOptions', () => {
    it('should dispatch a toggleDropdownOptions action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.toggleDropdownOptions(true, 'material');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.toggleDropdownOptions({
          active: true,
          dropdownId: 'material',
        })
      );
    });
  });

  describe('updateRequisitionName', () => {
    it('should dispatch a updateRequisitionName action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.updateRequisitionName('1', 'test');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.updateRequisitionName({
          projectId: '1',
          name: 'test',
        })
      );
    });
  });
});

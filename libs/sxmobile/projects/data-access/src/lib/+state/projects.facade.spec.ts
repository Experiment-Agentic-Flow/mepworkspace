import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ProjectsActions from './projects.actions';
import { FacetsItem, IndustryType, PurchaseList, SortOrder } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/shared/model';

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

  describe('refreshFacets', () => {
    it('should dispatch a refreshFacets action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.refreshFacets();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.refreshFacets());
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
      projectsFacade.applyDropdownFilter([facetsItem], 'material');

      expect(store.dispatch).toHaveBeenCalledWith(
        ProjectsActions.applyDropdownFilter({ items: [facetsItem], dropdownId: 'material' })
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

  describe('clearAllFilters', () => {
    it('should dispatch a clearAllFilters action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.clearAllFilters();

      expect(store.dispatch).toHaveBeenCalled();
    });
  });

  describe('resetSearchText', () => {
    it('should dispatch a resetSearchText action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.resetSearchText();

      expect(store.dispatch).toHaveBeenCalled();
    });
  });

  describe('refreshProducts', () => {
    it('should dispatch a refreshProducts action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.refreshProducts();

      expect(store.dispatch).toHaveBeenCalled();
    });
  });

  describe('getProjectById', () => {
    it('should dispatch a getProjectById action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.getProjectById('testProject');

      expect(store.dispatch).toHaveBeenCalled();
    });
  });

  describe('loadProducts', () => {
    it('should dispatch a loadProducts action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.loadProducts('testMode', 'testSearchText', 1, 1, {} as any);

      expect(store.dispatch).toHaveBeenCalled();
    });
  });
});

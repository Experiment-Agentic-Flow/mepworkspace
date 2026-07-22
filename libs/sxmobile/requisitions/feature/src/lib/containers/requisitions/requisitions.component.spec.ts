import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionsComponent } from './requisitions.component';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { allProjectConst, ProcurementProject, requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

let mockProject: ProcurementProject = {
  id: 'mockId',
  projectName: 'mockProjectName',
  formattedAddress: 'mockAddress',
  createdAt: '2023-01-01T00:00:00Z',
  startDate: '2023-01-01T00:00:00Z',
};

describe('RequsitionsComponent', () => {
  let component: RequisitionsComponent;
  let fixture: ComponentFixture<RequisitionsComponent>;

  beforeEach(async () => {
    const requisitionsFacadeStub = MockService(SxmobileRequisitionsFacade, {
      getRequisitionItems$: EMPTY,
      isRequisitionsLoadSuccess$: EMPTY,
      isRequisitionsLoadFailure$: EMPTY,
      getActiveTabId$: EMPTY,
    });

    const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
      setActiveMainRoute: jest.fn(),
      allUserProjectsItems$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [RequisitionsComponent, MepSpinnerDirectiveStub],
      providers: [
        {
          provide: SxmobileRequisitionsFacade,
          useFactory: () => requisitionsFacadeStub,
        },
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequisitionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reload the page', () => {
    const reloadMock = jest.fn();
    component.windowRef = {
      location: {
        reload: reloadMock,
      },
    } as any;

    component.reloadPage();

    expect(reloadMock).toHaveBeenCalled();
  });

  describe('onTabChange', () => {
    it('should not change active tab if the same tab is clicked', () => {
      component.activeTabId = requisitionTabsConst.All.id;
      let event = { detail: requisitionTabsConst.All.id } as any;
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      const setActiveTabIdSpy = jest.spyOn(facade, 'setActiveTabId');

      component.onTabChange(event);
      expect(component.activeTabId).toBe(requisitionTabsConst.All.id);
      expect(setActiveTabIdSpy).not.toHaveBeenCalled();
    });

    it('should not change active tab if spinners are loading', () => {
      component.showSpinner = true;
      component.activeTabId = requisitionTabsConst.All.id;
      let event = { detail: requisitionTabsConst.Submitted.id } as any;
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      const setActiveTabIdSpy = jest.spyOn(facade, 'setActiveTabId');

      component.onTabChange(event);
      expect(component.activeTabId).toBe(requisitionTabsConst.All.id);
      expect(setActiveTabIdSpy).not.toHaveBeenCalled();
    });

    it('should reset page and change active tab if a tab is clicked', () => {
      component.activeTabId = requisitionTabsConst.All.id;
      let event = { detail: requisitionTabsConst.Submitted.id } as any;
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      const setActiveTabIdSpy = jest.spyOn(facade, 'setActiveTabId');
      const clearProductImageLoadStateMapSpy = jest.spyOn(component, 'clearProductImageLoadStateMap');

      component.onTabChange(event);
      expect(component.activeTabName).toBe(requisitionTabsConst.Submitted.label);
      expect(component.requisitionItems).toBeNull();
      expect(component.pageToLoad).toBe(1);
      expect(setActiveTabIdSpy).toHaveBeenCalledWith(requisitionTabsConst.Submitted.id);
      expect(clearProductImageLoadStateMapSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit block', () => {
    it('should set spinners to false when isRequisitionsLoadSuccess$ emits', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      facade.isRequisitionsLoadSuccess$ = of(true) as any;
      component.ngOnInit();

      expect(component.showSpinner).toBeFalsy();
      expect(component.showSmallSpinner).toBeFalsy();
    });

    it('should set spinners to false when isRequisitionsLoadFailure$ emits', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      facade.isRequisitionsLoadFailure$ = of(true) as any;
      component.ngOnInit();

      expect(component.showSpinner).toBeFalsy();
      expect(component.showSmallSpinner).toBeFalsy();
    });

    it('should set default active tab and call loadRequisitionsHandler', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      facade.getActiveTabId$ = of(null) as any;
      component.ngOnInit();

      expect(component.activeTabId).toEqual(requisitionTabsConst.All.id);
      expect(component.activeTabName).toEqual(requisitionTabsConst.All.label);
      expect(component.tabs[0].active).toBeTruthy();
      expect(loadRequisitionsSpy).toHaveBeenCalled();
    });

    it('should set active tab from state and call loadRequisitionsHandler', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      facade.getActiveTabId$ = of(2) as any;
      component.ngOnInit();

      expect(component.activeTabId).toEqual(requisitionTabsConst.Submitted.id);
      expect(component.activeTabName).toEqual(requisitionTabsConst.Submitted.label);
      expect(component.tabs[1].active).toBeTruthy();
      expect(loadRequisitionsSpy).toHaveBeenCalled();
    });

    it('should set projects and selectedProject when allUserProjectsItems$ emits', () => {
      const facade = TestBed.inject(SxmobileProjectsFacade);
      const mockProjects = [
        { id: '1', name: 'Project 1' },
        { id: '2', name: 'Project 2' },
      ];

      facade.allUserProjectsItems$ = of(mockProjects) as any;
      component.ngOnInit();

      expect(component.projects).toEqual([allProjectConst, ...mockProjects]);
      expect(component.projects.length).toEqual(3);
      expect(component.selectedProject).toEqual(allProjectConst);
    });

    it('should reset requisition summary', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const resetRequisitionSummarySpy = jest.spyOn(facade, 'resetRequisitionSummary');

      component.ngOnInit();

      expect(resetRequisitionSummarySpy).toHaveBeenCalled();
    });
  });

  describe('loadRequisitionsHandler', () => {
    beforeEach(() => {
      component.tabs = [
        { id: 0, label: RequisitionStatuses.Approved, active: true },
        { id: 1, label: RequisitionStatuses.Submitted, active: false },
      ];
      component.paginationDetails = { pageNumber: 2, pageSize: 1 };
    });

    it('should set showSpinner to true when the first page is loading', () => {
      component.paginationDetails.pageNumber = 1;
      component.selectedProject = allProjectConst;

      component.loadRequisitionsHandler();
      expect(component.showSpinner).toBeTruthy();
      expect(component.showSmallSpinner).toBeFalsy();
    });

    it('should set showSmallSpinner to true when loading subsequent pages', () => {
      component.paginationDetails.pageNumber = 2;
      component.selectedProject = allProjectConst;
      component.pageToLoad = 2;

      component.loadRequisitionsHandler();
      expect(component.showSpinner).toBeFalsy();
      expect(component.showSmallSpinner).toBeTruthy();
    });

    it('should call loadRequisitions with correct params for a normal project', () => {
      component.selectedProject = mockProject;
      component.activeTabName = 'Approved';
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      const loadRequisitionsSpy = jest.spyOn(facade, 'loadRequisitions');

      component.loadRequisitionsHandler();
      expect(loadRequisitionsSpy).toHaveBeenCalledWith(
        'Approved',
        component.paginationDetails.pageSize,
        component.pageToLoad,
        mockProject.id
      );
    });

    it('should call loadRequisitions with undefined project id if All project is selected', () => {
      component.selectedProject = allProjectConst;
      component.activeTabName = 'All';
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      const loadRequisitionsSpy = jest.spyOn(facade, 'loadRequisitions');

      component.loadRequisitionsHandler();
      expect(loadRequisitionsSpy).toHaveBeenCalledWith(
        'All',
        component.paginationDetails.pageSize,
        component.pageToLoad,
        undefined
      );
    });

    it('should increment pageToLoad and set requisitionItems after requisitions load success', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const mockRequisitionItems = {
        items: [
          {
            id: '1',
            status: RequisitionStatuses.Approved,
            projectId: 'mockProjectId',
            requisitionNumber: 'REQ-123',
            createdAt: '2023-01-01T00:00:00Z',
            updatedAt: '2023-01-02T00:00:00Z',
          },
        ],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 1,
      };
      component.selectedProject = allProjectConst;

      facade.getRequisitionItems$ = of(mockRequisitionItems) as any;
      facade.isRequisitionsLoadSuccess$ = of(true) as any;
      component.loadRequisitionsHandler();

      expect(component.requisitionItems).toEqual(mockRequisitionItems);
      expect(component.pageToLoad).toBe(2);
    });
  });

  describe('onItemClick', () => {
    it('should call setSelectedRequisitionId with the given requisitionId', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const setSelectedRequisitionIdSpy = jest.spyOn(facade, 'setSelectedRequisitionId');

      const requisitionId = '12345';
      component.onItemClick(requisitionId);

      expect(setSelectedRequisitionIdSpy).toHaveBeenCalledWith(requisitionId);
    });

    it('should navigate to the requisition details page with the given requisitionId', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      const requisitionId = '12345';
      component.onItemClick(requisitionId);

      expect(navigateSpy).toHaveBeenCalledWith(['requisitions', requisitionId]);
    });
  });

  describe('setImageLoadedState', () => {
    it('should set product image loaded state', () => {
      component.productImageLoadStateMap = {};

      component.setImageLoadedState('testId');

      expect(component.productImageLoadStateMap['testId']).toBeTruthy();
    });
  });

  describe('clearProductImageLoadStateMap', () => {
    it('should clear image loaded state', () => {
      component.productImageLoadStateMap = {
        key1: 'testId',
        key2: 'testId2',
      };

      component.clearProductImageLoadStateMap();

      expect(Object.keys(component.productImageLoadStateMap).length).toEqual(0);
    });
  });

  describe('onScroll', () => {
    it('should set displayHeaderContent to true when scrolled to the top', () => {
      const event = { target: { scrollTop: 0, clientHeight: 100, scrollHeight: 200 } } as any;
      component.displayHeaderContent = false;

      component.onScroll(event);
      expect(component.displayHeaderContent).toBeTruthy();
    });

    it('should set displayHeaderContent to false when scrolled down', () => {
      const event = { target: { scrollTop: 50, clientHeight: 100, scrollHeight: 200 } } as any;
      component.displayHeaderContent = true;

      component.onScroll(event);
      expect(component.displayHeaderContent).toBeFalsy();
    });

    it('should call loadRequisitionsHandler when scrolled to the bottom', () => {
      const event = { target: { scrollTop: 100, clientHeight: 100, scrollHeight: 200 } } as any;
      const loadRequisitionsHandlerSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      component.onScroll(event);
      expect(loadRequisitionsHandlerSpy).toHaveBeenCalled();
    });

    it('should not call loadRequisitionsHandler when not scrolled to the bottom', () => {
      const event = { target: { scrollTop: 0, clientHeight: 10, scrollHeight: 200 } } as any;
      const loadRequisitionsHandlerSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      component.onScroll(event);
      expect(loadRequisitionsHandlerSpy).not.toHaveBeenCalled();
    });

    it('should not call loadRequisitionsHandler when spinners are visible', () => {
      const event = { target: { scrollTop: 100, clientHeight: 100, scrollHeight: 200 } } as any;
      component.showSmallSpinner = true;
      const loadRequisitionsHandlerSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      component.onScroll(event);
      expect(loadRequisitionsHandlerSpy).not.toHaveBeenCalled();
    });

    it('should not call loadRequisitionsHandler when on the last page', () => {
      const event = { target: { scrollTop: 100, clientHeight: 100, scrollHeight: 200 } } as any;
      component.pageToLoad = 3;
      component.requisitionItems = {
        totalPages: 2,
        items: [],
        itemCount: 10,
        totalItems: 10,
        pageNumber: 2,
        pageSize: 1,
      };
      const loadRequisitionsHandlerSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      component.onScroll(event);
      expect(loadRequisitionsHandlerSpy).not.toHaveBeenCalled();
    });
  });

  describe('toggleDropwdown', () => {
    it('should toggle the dropdown state', () => {
      component.isDropDownOpen = false;

      component.toggleDropdown(true as any);

      expect(component.isDropDownOpen).toBeTruthy();
    });

    it('should close the dropdown if it is open', () => {
      component.isDropDownOpen = true;

      component.toggleDropdown(false as any);

      expect(component.isDropDownOpen).toBeFalsy();
    });
  });

  describe('selectItem', () => {
    beforeEach(() => {
      component.isDropDownOpen = true;
      component.selectedProject = allProjectConst;
    });

    it('should close the dropdown and set selected project', () => {
      component.selectItem(mockProject);

      expect(component.isDropDownOpen).toBeFalsy();
      expect(component.selectedProject).toEqual(mockProject);
      expect(component.pageToLoad).toEqual(1);
      expect(component.requisitionItems).toBeNull();
    });

    it('should call loadRequisitionsHandler', () => {
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitionsHandler');

      component.selectItem(mockProject);

      expect(loadRequisitionsSpy).toHaveBeenCalled();
    });

    it('should call resetRequisitionSummary', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);
      const resetRequisitionSummarySpy = jest.spyOn(requisitionsFacade, 'resetRequisitionSummary');

      component.selectItem(mockProject);

      expect(resetRequisitionSummarySpy).toHaveBeenCalled();
    });
  });
});

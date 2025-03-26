import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';
import { EMPTY, of, Subject } from 'rxjs';
import { Renderer2 } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { DOCUMENT } from '@angular/common';
import { ProcurementProject, RoutesEnum } from '@hcworkspace/sxmobile/shared/model';
import { MockService } from 'ng-mocks';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';

const mockProject = {
  id: '1',
  projectName: 'Westminster Building',
  formattedAddress: '123 A St. Beverly Hills, CA 90210',
  createdAt: new Date('01 July 2001').toDateString(),
  startDate: new Date('17 July 2001').toDateString(),
};

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let mockProjectsFacade: jest.Mocked<SxmobileProjectsFacade>;
  let mockQuickListFacade: jest.Mocked<SxmobileQuickListFacade>;
  let mockRenderer: jest.Mocked<Renderer2>;
  let renderer: Renderer2;
  let mockRouter: any;

  beforeEach(async () => {
    mockProjectsFacade = {
      setActiveMainRoute: jest.fn(),
      resetSelectedProject: jest.fn(),
      setSelectedProject: jest.fn(),
      getActiveMainRoute$: of('projects'),
      selectedProject$: of({ id: '123' }),
      allUserProjectsItems$: of([]),
      getActiveQuickList$: of('123'),
      setActiveQuickList: jest.fn(),
      resetActiveQuickList: jest.fn(),
    } as unknown as jest.Mocked<SxmobileProjectsFacade>;

    mockQuickListFacade = {
      setActiveMainRoute: jest.fn(),
      resetSelectedProject: jest.fn(),
      setSelectedProject: jest.fn(),
      getActiveMainRoute$: of('projects'),
      selectedProject$: of({ id: '123' }),
      allUserProjectsItems$: of([]),
      getActiveQuickList$: of('123'),
      setActiveQuickList: jest.fn(),
      resetActiveQuickList: jest.fn(),
    } as unknown as jest.Mocked<SxmobileQuickListFacade>;

    const mockNavigationFacade = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    mockRouter = {
      navigate: () => {},
      events: new Subject<any>(),
      url: '/projects/123',
    } as any;

    mockRenderer = {
      listen: jest.fn(),
    } as unknown as jest.Mocked<Renderer2>;

    const documentMock = {
      querySelector: jest.fn().mockReturnValue({
        setAttribute: jest.fn(),
        contains: jest.fn().mockReturnValue(false),
        remove: jest.fn(),
        appendChild: jest.fn(),
      }),
      querySelectorAll: jest.fn().mockReturnValue([
        {
          setAttribute: jest.fn(),
          contains: jest.fn().mockReturnValue(false),
          remove: jest.fn(),
          appendChild: jest.fn(),
        },
      ]),
    };

    const navigationFacadeStub = {
      menuType$: EMPTY,
      isMenuTypeLoaded$: EMPTY,
      activeMenu$: EMPTY,
    };

    await TestBed.configureTestingModule({
      declarations: [SidebarComponent],
      providers: [
        { provide: SxmobileProjectsFacade, useValue: mockProjectsFacade },
        { provide: SxmobileQuickListFacade, useValue: mockQuickListFacade },
        { provide: NavigationFacade, useValue: mockNavigationFacade },
        { provide: Router, useFactory: () => mockRouter },
        { provide: Renderer2, useValue: mockRenderer },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    renderer = TestBed.inject(Renderer2);
    const doc = TestBed.inject(DOCUMENT);
    Object.assign(doc, documentMock);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call onClickOutside when document is clicked', () => {
    jest.spyOn(component, 'onClickOutside');
    const event = new MouseEvent('click');
    (renderer.listen as jest.Mock).mockImplementation((target, eventName, callback) => {
      if (target === 'document' && eventName === 'click') {
        callback(event);
      }
    });
    document.dispatchEvent(event);
    expect(component.onClickOutside).toHaveBeenCalledWith(event);
  });

  describe('ngOnInit', () => {
    it('should subscribe to projects and quick list streams', () => {
      const changeActiveProjectSpy = jest.spyOn(component, 'changeActiveProject');
      const changeActiveQuickListSpy = jest.spyOn(component, 'changeActiveQuickList');
      component.ngOnInit();

      expect(component.projectsExpanded).toBe(true);
      expect(changeActiveProjectSpy).toHaveBeenCalled();
      expect(changeActiveQuickListSpy).toHaveBeenCalled();
    });

    it('should handle route change on NavigationEnd event', () => {
      jest.spyOn(component, 'handleRouteChange');
      component.ngOnInit();
      mockRouter.events.next(new NavigationEnd(1, '/projects/123', '/projects/123'));
      fixture.detectChanges();
      expect(component.handleRouteChange).toHaveBeenCalledWith('projects', ['', 'projects', '123']);
    });
  });

  describe('handleRouteChange', () => {
    it('should handle route change for Requisitions', () => {
      component.projects = [mockProject];
      component.handleRouteChange(RoutesEnum.Requisitions, ['requisitions']);
      expect(mockProjectsFacade.resetSelectedProject).toHaveBeenCalled();
      expect(mockProjectsFacade.setActiveMainRoute).toHaveBeenCalledWith(RoutesEnum.Requisitions);
    });

    it('should handle route change for Projects', () => {
      jest.spyOn(component, 'selectProject');
      component.projects = [mockProject];
      component.handleRouteChange(RoutesEnum.Projects, ['', 'projects', '123']);
      expect(component.selectProject).toHaveBeenCalledWith('123');
      expect(mockProjectsFacade.setActiveMainRoute).toHaveBeenCalledWith(RoutesEnum.Projects);
    });

    it('should handle route change for QuickList', () => {
      component.projects = [mockProject];
      component.handleRouteChange(RoutesEnum.QuickList, ['', 'quick-list', '456']);
      expect(component.activeQuickList).toBe('456');
    });
  });

  describe('changeMainRoute', () => {
    it('should set activeMainRoute and navigate to the requisitions route', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.changeMainRoute('requisitions');
      expect(mockProjectsFacade.setActiveMainRoute).toHaveBeenCalledWith('requisitions');
      expect(mockProjectsFacade.resetSelectedProject).toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith(['/requisitions']);
      expect(component.projectsExpanded).toBe(false);
    });
  });

  describe('changeExpanded', () => {
    it('should toggle projectsExpanded state', () => {
      component.projectsExpanded = false;
      component.changeExpanded();
      expect(component.projectsExpanded).toBe(true);

      component.changeExpanded();
      expect(component.projectsExpanded).toBe(false);
    });
  });

  describe('changeActiveProject', () => {
    it('should set the active project and navigate to project page', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
      const project = { id: '123', projectName: 'Test Project' } as ProcurementProject;
      component.changeActiveProject(project);
      expect(mockProjectsFacade.setSelectedProject).toHaveBeenCalledWith(project);
      expect(navigateSpy).toHaveBeenCalledWith(['projects/123']);
      expect(component['activeProject']).toBe(project);
    });
  });

  describe('changeActiveQuickList', () => {
    it('should set the active quick list and navigate to quick list page', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.changeActiveQuickList('123');
      expect(mockQuickListFacade.setActiveQuickList).toHaveBeenCalledWith('123');
      expect(navigateSpy).toHaveBeenCalledWith(['quick-list/123']);
    });
  });

  describe('onClickOutside', () => {
    it('should hide the sidebar when clicking outside', () => {
      const event = new MouseEvent('click');
      const hideSidebarSpy = jest.spyOn(component, 'hideSidebar');
      component.onClickOutside(event);
      expect(hideSidebarSpy).toHaveBeenCalled();
    });
  });

  describe('isActiveProject', () => {
    it('should return is active project', () => {
      const mockId = 'mockId';
      component.activeProject = {
        id: mockId,
        projectName: '',
        formattedAddress: '',
        createdAt: '',
        startDate: '',
      };
      const result = component.isActiveProject(mockId);
      expect(result).toBeTruthy();
    });
  });

  describe('isActiveQuickList', () => {
    it('should return is active quick list', () => {
      const mockActiveQuickList = 'mockActiveQuickList';
      component.activeQuickList = mockActiveQuickList;
      const result = component.isActiveQuickList(mockActiveQuickList);
      expect(result).toBeTruthy();
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';
import { EMPTY, of } from 'rxjs';
import { Renderer2 } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { DOCUMENT } from '@angular/common';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { MockService } from 'ng-mocks';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { filter } from 'rxjs/operators';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let mockProjectsFacade: jest.Mocked<SxmobileProjectsFacade>;
  let mockQuickListFacade: jest.Mocked<SxmobileQuickListFacade>;
  let mockRenderer: jest.Mocked<Renderer2>;
  let mockDocument: Document;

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

    const router: Router = {
      navigate: () => {},
      events: of(new NavigationEnd(0, 'url', '/url')).pipe(filter((event) => event instanceof NavigationEnd)),
    } as any;

    mockRenderer = {
      listen: jest.fn(),
    } as unknown as jest.Mocked<Renderer2>;

    mockDocument = document;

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
        { provide: Router, useFactory: () => router },
        { provide: Renderer2, useValue: mockRenderer },
        { provide: DOCUMENT, useValue: mockDocument },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger ngOnInit lifecycle
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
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
      jest.spyOn(mockDocument, 'querySelector').mockReturnValue({
        contains: jest.fn().mockReturnValue(false),
      } as unknown as HTMLElement);

      const hideSidebarSpy = jest.spyOn(component, 'hideSidebar');
      component.onClickOutside(event);
      expect(hideSidebarSpy).toHaveBeenCalled();
    });
  });
});

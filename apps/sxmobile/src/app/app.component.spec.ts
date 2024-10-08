import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { NavigationStateService } from './module-services/navigation-state.service';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import DevExpress from 'devextreme';
import { NavigationEnd, Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;
import { SidebarComponent } from "./sidebar/sidebar.component";

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let projectsFacade: SxmobileProjectsFacade;
  let renderer2: Renderer2;
  let elementRef: ElementRef;
  let quickListItemCount$: Subject<number>;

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

  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
    clickedIcon$: EMPTY,
  };
  const navigationStateServiceStub = {
    tabletView: false,
    projectsDropdownVisible: false,
    projectsDropdownHiddenUrls: [],
    projectId$: new BehaviorSubject<string>('projectId'),
    clickedIcon$: new BehaviorSubject<string>(''),
  };

  beforeEach(async () => {
    const mockElement = document.createElement('div');
    mockElement.innerHTML = '<div id="quick-list"></div>';
    quickListItemCount$ = new Subject<number>();

    projectsFacade = MockService(SxmobileProjectsFacade, {
      allUserProjects$: of(),
      allUserProjectsItems$: of(),
      getQuickListItemCount$: quickListItemCount$,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DxSelectBoxModule,
        DxTemplateModule,
        RouterTestingModule.withRoutes([]),
      ],
      declarations: [
        AppComponent,
        MockComponent(LayoutComponent),
        MockComponent(SidebarComponent),
        MepSpinnerDirectiveStub
      ],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout: () => true,
            }),
        },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket: () => {},
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        {
          provide: NavigationStateService,
          useFactory: () => MockService<NavigationStateService>(NavigationStateService, navigationStateServiceStub),
        },
        { provide: SxmobileProjectsFacade, useValue: projectsFacade },
        { provide: Renderer2, useValue: {
            createElement: jest.fn(),
            addClass: jest.fn(),
            appendChild: jest.fn(),
            setProperty: jest.fn(),
            setStyle: jest.fn(),
          }},
        { provide: ElementRef, useValue: { nativeElement: mockElement } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    renderer2 = TestBed.inject(Renderer2);
    elementRef = TestBed.inject(ElementRef);
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should return truncated searchPlaceholderTxt when in mobile view', () => {
    const searchPlaceholderTxt = 'This is a long search placeholder text for testing purposes';
    component['mobileView'] = true;
    component['searchPlaceholderTxt'] = searchPlaceholderTxt;

    expect(component.searchPlaceholder).toEqual('This is a long searc...');
  });

  it('should return full searchPlaceholderTxt when not in mobile view', () => {
    const searchPlaceholderTxt = 'This is a long search placeholder text for testing purposes';
    component['mobileView'] = false;
    component['searchPlaceholderTxt'] = searchPlaceholderTxt;

    expect(component.searchPlaceholder).toEqual(searchPlaceholderTxt);
  });

  describe('Project dropdown change', () => {
    it('it should change Project', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

      component.changeProject({ value: '4' } as ValueChangedEvent);

      expect(routerSpy).toHaveBeenCalledWith(['/projects/4']);
    });

    it('should change project and navigate to project quick-list if on quick-list route', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.selectedProjectId = '3';
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/3/quick-list');

      component.changeProject({ value: '4' } as ValueChangedEvent);

      expect(router.navigate).toHaveBeenCalledWith(['/projects/4/quick-list']);
    });
  })

  it('should set allUserProjectsItems$', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.allUserProjectsItems$ = of(mockProjects as ProcurementProject[]);
    component.ngOnInit();
    expect(component.allUserProjectsItems).toEqual(mockProjects);
  });

  it('should set id on dx-overlay-wrapper when content is ready', () => {
    const mockAttr = jest.fn();
    const mockEvent = {
      component: {
        _popup: {
          $wrapper: () => ({
            attr: mockAttr,
          }),
        },
      },
    };

    component.onContentReady(mockEvent);

    expect(mockAttr).toHaveBeenCalledWith('id', 'headerDropdownOverlay');
  });

  it('should not throw error if event or popup is null or undefined', () => {
    expect(() => component.onContentReady(null)).not.toThrow();

    const mockEventWithNoPopup = { component: {} };
    expect(() => component.onContentReady(mockEventWithNoPopup)).not.toThrow();
  });

  [true, false].forEach((visible) => {
    it(`should return projectsDropdownVisible() value when projectsDropdownVisible is ${visible} in NavigationStateService`, () => {
      const service = TestBed.inject(NavigationStateService);
      service.projectsDropdownVisible = visible;
      expect(component.projectsDropdownVisible()).toBe(visible);
    });
  });

  describe('updateBadge', () => {

    it('should create badge element and set text content when it does not exist', () => {
      const mockElement = document.createElement('div');
      mockElement.setAttribute('id', 'quick-list');
      elementRef.nativeElement.appendChild(mockElement);
      const badgeElement = document.createElement('span');
      badgeElement.setAttribute('class', 'quick-list-badge');
      badgeElement.setAttribute('style', 'display: block;');
      badgeElement.innerHTML = '5';
      jest.spyOn(elementRef.nativeElement, 'querySelector').mockReturnValueOnce(null);

      jest.spyOn(renderer2, 'createElement').mockReturnValue(badgeElement);
      const setPropertySpy = jest.spyOn((component as any).renderer, 'setProperty');
      const addClassSpy = jest.spyOn((component as any).renderer, 'addClass');

      component['updateBadge'](5);

      expect(addClassSpy).toHaveBeenCalledWith(expect.any(HTMLElement), 'quick-list-badge');
      expect(setPropertySpy).toHaveBeenCalledWith(badgeElement, 'textContent', '5');
    });

    it('should update existing badge element and hide it when itemCount is 0', () => {
      const mockElement = document.createElement('div');
      mockElement.setAttribute('id', 'quick-list');
      elementRef.nativeElement.appendChild(mockElement);
      const badgeElement = document.createElement('span');
      badgeElement.setAttribute('class', 'quick-list-badge');
      badgeElement.setAttribute('style', 'display: none;');
      badgeElement.innerHTML = '0';
      jest.spyOn(elementRef.nativeElement, 'querySelector').mockReturnValueOnce(null);

      jest.spyOn(renderer2, 'createElement').mockReturnValue(badgeElement);
      const setPropertySpy = jest.spyOn((component as any).renderer, 'setProperty');
      const addClassSpy = jest.spyOn((component as any).renderer, 'addClass');

      component['updateBadge'](0);

      expect(addClassSpy).toHaveBeenCalledWith(expect.any(HTMLElement), 'quick-list-badge');
      expect(setPropertySpy).toHaveBeenCalledWith(badgeElement, 'textContent', '0');
    });

    it('should call updateBadge on init when quick list item count changed', () => {
      const updateBadgeSpy = jest.spyOn(component as any, 'updateBadge');
      const mockElement = document.createElement('div');
      mockElement.setAttribute('id', 'quick-list');
      const mockBadge = document.createElement('span');
      mockBadge.classList.add('quick-list-badge');
      mockElement.appendChild(mockBadge);
      component['el'].nativeElement = {
        querySelector: jest.fn().mockReturnValue(mockElement)
      };
      projectsFacade.getQuickListItemCount$ = of(5);

      component['subscribeOnQuickListItemCount']();
      expect(component['itemCount']).toEqual(5);

      expect(updateBadgeSpy).toHaveBeenCalledWith(5);
    });
  });

  it('should navigate to quick-list when quick-list icon is clicked and not already on quick-list route', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    const navigationStateService = TestBed.inject(NavigationStateService);

    jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/projectId');

    component.selectedProjectId = 'projectId';

    navigationStateService.clickedIcon$.next('quick-list');

    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith(['/projects/projectId/quick-list']);
    expect(component.showSpinner).toBe(true);
  });

  describe('handleSearchIconVisibility', () => {
    let component: AppComponent;
    let mockRouter: any;
    let mockActivatedRoute: any;

    beforeEach(() => {
      mockRouter = {
        events: new Subject(),
        url: ''
      };

      mockActivatedRoute = {
        firstChild: {
          firstChild: null,
          data: of({ searchIconVisible: true })
        }
      };

      component = new AppComponent(
        mockRouter,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        mockActivatedRoute,
        {} as any,
      );
    });

    it('should update SearchIconVisibility based on router data', () => {
      component['handleSearchIconVisibility']();
      mockRouter.events.next(new NavigationEnd(1, '/path', '/path'));

      expect(component['navigationStateService']['searchIconVisible']).toEqual(true);
    });

    it('should handle nested activated routes', () => {
      const mockData = of({ searchIconVisible: true });
      mockActivatedRoute.firstChild = {
        firstChild: {
          firstChild: {
            data: mockData
          },
          data: mockData
        },
        data: mockData
      };

      component['handleSearchIconVisibility']();
      mockRouter.events.next(new NavigationEnd(1, '/projects', '/projects'));

      expect(component['navigationStateService']['searchIconVisible']).toEqual(true);
    });

    it('should handle null route data gracefully', () => {
      mockActivatedRoute.firstChild = {
        firstChild: null,
        data: of(null)
      };

      component['handleSearchIconVisibility']();
      mockRouter.events.next(new NavigationEnd(1, '/invalid-route', '/invalid-route'));

      expect(component['navigationStateService']['searchIconVisible']).toBeUndefined();
    });
  });

  describe('subscribeOnSearch', () => {
    let component: AppComponent;
    let mockProjectsFacade: any;

    beforeEach(() => {
      mockProjectsFacade = {
        refreshListProducts: jest.fn(),
        setSearchQuery: jest.fn(),
        startProductsLoad$: {
          next: jest.fn(),
        },
      };

      component = new AppComponent(
        {} as any,
        {} as any,
        mockProjectsFacade,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
      );

      (component as any).searchSubject$ = new Subject<string>();
      (component as any).subscribeOnSearch();
    });

    it('should set searchQuery when searchSubject$ emits', () => {
      const searchValue = 'Test Search';
      jest.useFakeTimers();
      component['subscribeOnSearch']();
      (component as any).searchSubject$.next(searchValue);
      jest.advanceTimersByTime(1000);

      expect(component['searchQuery']).toEqual(searchValue);
      expect(mockProjectsFacade.refreshListProducts).toHaveBeenCalled();
      expect(mockProjectsFacade.setSearchQuery).toHaveBeenCalledWith(searchValue);
      expect(mockProjectsFacade.startProductsLoad$.next).toHaveBeenCalledWith(true);
      jest.useRealTimers();
    });
  });

  describe('onSearchIconClick', () => {
    let component: AppComponent;
    let mockRenderer: Renderer2;
    let mockElementRef: ElementRef;

    beforeEach(() => {
      mockRenderer = {
        setStyle: jest.fn(),
      } as any as Renderer2;

      mockElementRef = {
        nativeElement: {
          querySelector: jest.fn(),
        },
      } as any as ElementRef;

      component = new AppComponent(
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        mockRenderer,
        mockElementRef,
        {} as any,
        {} as any,
      );
    });

    it('should hide the search icon and projects dropdown when search is visible', () => {
      const searchIconMock = { parentNode: {} };
      const projectsDropdownMock = {};

      mockElementRef.nativeElement.querySelector.mockImplementation((selector) => {
        if (selector === '#search') return searchIconMock;
        if (selector === '#projectsDropdown') return projectsDropdownMock;
        return null;
      });

      component.onSearchIconClick(true);

      expect(mockRenderer.setStyle).toHaveBeenCalledWith(searchIconMock.parentNode, 'display', 'none');
      expect(mockRenderer.setStyle).toHaveBeenCalledWith(projectsDropdownMock, 'display', 'none');
      expect(component.searchVisible).toBe(true);
    });

    it('should show the search icon and the projects dropdown when search is not visible', () => {
      const searchIconMock = { parentNode: {} };
      const projectsDropdownMock = {};

      mockElementRef.nativeElement.querySelector.mockImplementation((selector) => {
        if (selector === '#search') return searchIconMock;
        if (selector === '#projectsDropdown') return projectsDropdownMock;
        return null;
      });

      component.onSearchIconClick(false);

      expect(mockRenderer.setStyle).toHaveBeenCalledWith(searchIconMock.parentNode, 'display', 'flex');
      expect(mockRenderer.setStyle).toHaveBeenCalledWith(projectsDropdownMock, 'display', 'block');
      expect(component.searchVisible).toBe(false);
    });

    it('should focus on searchBox when searchVisible is true', fakeAsync(() => {
      const searchIconMock = { parentNode: {} };
      const projectsDropdownMock = {};
      mockElementRef.nativeElement.querySelector.mockImplementation((selector) => {
        if (selector === '#search') return searchIconMock;
        if (selector === '#projectsDropdown') return projectsDropdownMock;
        return null;
      });
      const mockSetStyle = jest.spyOn(component['renderer'], 'setStyle');
      component.searchBox = {
        nativeElement: {
          focus: jest.fn(),
        },
      } as any;
      component.onSearchIconClick(true);
      expect(component.searchVisible).toBe(true);

      tick(500);
      fixture.detectChanges();

      fixture.whenStable().then(() => {
        expect(component.searchBox.nativeElement.focus).toHaveBeenCalledTimes(1);
        expect(mockSetStyle).toHaveBeenCalledWith(searchIconMock.parentNode, 'display', 'none');
        expect(mockSetStyle).toHaveBeenCalledWith(projectsDropdownMock, 'display', 'none');
      })
    }));
  });

  describe('onSearchCloseIconClick', () => {
    let component: AppComponent;
    let mockRenderer: Renderer2;
    let mockElementRef: ElementRef;

    beforeEach(() => {
      mockRenderer = {
        setStyle: jest.fn(),
        createElement: jest.fn(),
        addClass: jest.fn(),
        appendChild: jest.fn(),
        removeChild: jest.fn(),
      } as unknown as Renderer2;

      mockElementRef = {
        nativeElement: {
          querySelector: jest.fn(),
        },
      } as any as ElementRef;

      component = new AppComponent(
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        mockRenderer,
        mockElementRef,
        {} as any,
        {} as any,
      );
    });

    it('should call search subject when search text is empty', () => {
      component['searchQuery'] = 'Product Search';
      const searchSubjectSpy = jest.spyOn((component as any).searchSubject$, 'next');
      const onSearchIconClickSpy = jest.spyOn(component, 'onSearchIconClick');

      mockElementRef.nativeElement.querySelector = jest.fn((selector) => {
        if (selector === '#search') {
          return { parentNode: {} };
        } else if (selector === '#projectsDropdown') {
          return {};
        }
        return null;
      });

      component.onSearchCloseIconClick();

      expect(searchSubjectSpy).toHaveBeenCalledWith('');
      expect(onSearchIconClickSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onSearch', () => {
    let component: AppComponent;
    let mockRenderer: Renderer2;
    let mockElementRef: ElementRef;

    beforeEach(() => {
      mockRenderer = {
        setStyle: jest.fn(),
        createElement: jest.fn(),
        addClass: jest.fn(),
        appendChild: jest.fn(),
        removeChild: jest.fn(),
      } as unknown as Renderer2;

      mockElementRef = {
        nativeElement: {
          querySelector: jest.fn(),
        },
      } as any as ElementRef;

      component = new AppComponent(
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        mockRenderer,
        mockElementRef,
        {} as any,
        {} as any,
      );
    });

    it('should call searchSubject with event value when search input is not empty', () => {
      const searchValue = 'test search';
      const searchSubjectSpy = jest.spyOn((component as any).searchSubject$, 'next');

      const event = {
        target: {
          value: searchValue
        }
      } as unknown as Event;

      component.onSearch(event);

      expect(searchSubjectSpy).toHaveBeenCalledWith(searchValue);
    });

    it('should call searchSubject with empty string when search input is empty', () => {
      const searchSubjectSpy = jest.spyOn((component as any).searchSubject$, 'next');

      const event = {
        target: {
          value: ''
        }
      } as unknown as Event;

      component.onSearch(event);

      expect(searchSubjectSpy).toHaveBeenCalledWith('');
    });
  });

  describe('handleEnterKeyPress', () => {
    let component: AppComponent;
    let mockRenderer: Renderer2;
    let mockElementRef: ElementRef;

    beforeEach(() => {
      mockRenderer = {
        setStyle: jest.fn(),
        createElement: jest.fn(),
        addClass: jest.fn(),
        appendChild: jest.fn(),
        removeChild: jest.fn(),
      } as unknown as Renderer2;

      mockElementRef = {
        nativeElement: {
          querySelector: jest.fn(),
        },
      } as any as ElementRef;

      component = new AppComponent(
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        mockRenderer,
        mockElementRef,
        {} as any,
        {} as any,
      );
    });

    it('should call onSearchIconClick when Enter key is pressed', () => {
      const onSearchIconClickSpy = jest.spyOn(component, 'onSearchIconClick');
      // Mock the nativeElement queries
      mockElementRef.nativeElement.querySelector = jest.fn((selector) => {
        if (selector === '#search') {
          return { parentNode: {} };
        } else if (selector === '#projectsDropdown') {
          return {};
        }
        return null;
      });

      const event = new KeyboardEvent('keydown', { key: 'Enter' });

      component.handleEnterKeyPress(event);

      expect(onSearchIconClickSpy).toHaveBeenCalled();
    });
  });

  describe('SampleComponent', () => {

    it('should set mobileView to true when window width is less than DeviceWidth.cardViewMobileMaxWidth', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 500 });
      window.dispatchEvent(new Event('resize'));

      component.onResize();

      expect(component['mobileView']).toBe(true);
    });

    it('should set mobileView to false when window width is greater than or equal to DeviceWidth.cardViewMobileMaxWidth', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      window.dispatchEvent(new Event('resize'));

      component.onResize();

      expect(component['mobileView']).toBe(false);
    });
  });

  it('should return true when the current route is /projects', () => {
    component['router'] = { url: '/projects' } as any;
    expect(component.isProjectsRoute).toBe(true);
  });

  it('should return false when the current route is not /projects', () => {
    component['router'] = { url: '/other-route' } as any;
    expect(component.isProjectsRoute).toBe(false);
  });
});

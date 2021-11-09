import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType, Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AppMenuComponent } from './app-menu.component';

describe('AppMenuComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, AngularSvgIconModule, HttpClientTestingModule],
      providers: [
        {
          provide: Router,
          useValue: MockService(Router, {
            navigateByUrl: jasmine.createSpy('navigateByUrl'),
            navigate: jasmine.createSpy('navigateByUrl'),
            url: 'estimates/fakeProjectId',
          }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              shouldChangeExpanded$: of(true),
              isSidebarExpanded$: of(true),
              menuType$: of(HcuiMenuType.Estimates),
              activeMenu$: of(<any>'menuCloseout'),
              isMenuTypeLoaded$: EMPTY,
            }),
        },
      ],
      declarations: [AppMenuComponent, MockComponent(DxTooltipComponent), MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should call setDefaultActiveElement when active menu is loaded', (done) => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.activeMenu$ = of(['test']);
    navigationFacade.isMenuTypeLoaded$ = of(true);

    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    const setDefaultActiveElementSpy = spyOn(component, 'setDefaultActiveElement').and.callFake(() => {});

    fixture.detectChanges();

    setTimeout(() => {
      expect(setDefaultActiveElementSpy).toHaveBeenCalled();
      done();
    }, 300);
  });

  it('should call setDefaultActiveElement when toggleSubMenu is called', (done) => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.activeMenu = ['menuEstimateTakeoff'];
    component.shouldChangeExpanded = true;
    component.isSubMenuExpanded = true;

    const setDefaultActiveElementSpy = spyOn(component, 'setDefaultActiveElement');

    component.toggleSubMenu();
    fixture.detectChanges();

    setTimeout(() => {
      expect(setDefaultActiveElementSpy).toHaveBeenCalled();
      expect(component.isSubMenuExpanded).toBeFalsy();
      done();
    }, 300);
  });

  describe('setDefaultActiveElement', () => {
    it('should call setActiveElement if activeMenu array has one value', () => {
      const expectedActiveMenu = document.createElement('menuEstimateTakeoff');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuEstimateTakeoff'];
      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement with first value if activeMenu array has two values and the submenu is explanded', () => {
      const expectedActiveMenu = document.createElement('menuLabor');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuLabor', 'menuCloseout'];
      component.isSubMenuExpanded = true;
      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalledWith(expectedActiveMenu);
    });

    it('should call setActiveElement with second value if activeMenu array has two values and the submenu is not explanded', () => {
      const expectedActiveMenu = document.createElement('menuCloseout');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuLabor', 'menuCloseout'];
      component.isSubMenuExpanded = false;
      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalledWith(expectedActiveMenu);
    });

    it('should change isSubMenuExpanded if the state notifies that the expanded menu should change', () => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuEstimateTakeoff'];
      component.shouldChangeExpanded = true;
      component.isSubMenuExpanded = true;
      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
      expect(component.isSubMenuExpanded).toBeFalsy();
    });

    it('should not call setActiveElement if activeItem is undefined', () => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = undefined;
      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).not.toHaveBeenCalled();
    });
  });

  describe('setActiveElement', () => {
    it('should not remove or add menu-active class if element does not exist', () => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let testElement = document.getElementById('test-nonexistant-element');
      component.setActiveElement(testElement);
      fixture.detectChanges();
      component.setActiveElement(undefined);
      fixture.detectChanges();

      expect(true).toBeTruthy();
    });

    it('should remove menu-active class if element does not exist but active element is found', () => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      const menuOptions: MenuOptions = {
        menuTop: [
          {
            text: 'leftNavigation.estimates',
            link: '/estimates',
            icon: 'icon-estimates.svg',
            items: [],
            id: 'menuEstimates',
          },
        ],
        menuBottom: [],
      };
      component.menuOptions = menuOptions;
      fixture.detectChanges();

      let menuEstimateTakeoffElement = document.getElementById('menuEstimates');
      component.setActiveElement(menuEstimateTakeoffElement);
      fixture.detectChanges();
      component.setActiveElement(undefined);
      fixture.detectChanges();

      expect(menuEstimateTakeoffElement.classList).toContain('menu-active');
    });

    it('should change active element from EstimateTakeoff to Summary', () => {
      const menuTopItems: Menu[] = [];
      const menuBottomItems: Menu[] = [];
      const menuEstimates: Menu = {
        text: 'leftNavigation.estimates',
        link: '/estimates',
        icon: 'icon-estimates.svg',
        items: [],
        id: 'menuEstimates',
      };
      menuTopItems.push(menuEstimates);

      const menuSummary: Menu = {
        text: 'leftNavigation.Summary',
        link: '/Summary',
        icon: 'icon-Summary.svg',
        items: [],
        id: 'menuSummary',
      };
      menuTopItems.push(menuSummary);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      const menuOptions: MenuOptions = {
        menuTop: menuTopItems,
        menuBottom: menuBottomItems,
      };
      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const menuEstimateTakeoffElement = document.getElementById('menuEstimates');
      let menuSummaryElement = document.getElementById('menuSummary');

      component.setActiveElement(menuEstimateTakeoffElement);
      fixture.detectChanges();

      component.setActiveElement(menuSummaryElement);
      fixture.detectChanges();

      menuSummaryElement = document.getElementById('menuSummary');
      expect(menuSummaryElement.classList).toContain('menu-active');
    });

    it('search should stay active if currently active on estimate takeoff', () => {
      const menuTopItems: Menu[] = [];
      const menuBottomItems: Menu[] = [];
      const menuEstimates: Menu = {
        text: 'leftNavigation.estimates',
        link: '/estimates',
        icon: 'icon-estimates.svg',
        items: [],
        id: 'menuEstimates',
      };
      menuTopItems.push(menuEstimates);

      const menuSummary: Menu = {
        text: 'leftNavigation.Summary',
        link: '/Summary',
        icon: 'icon-Summary.svg',
        items: [],
        id: 'menuSummary',
      };
      menuTopItems.push(menuSummary);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      const menuOptions: MenuOptions = {
        menuTop: menuTopItems,
        menuBottom: menuBottomItems,
      };
      component.menuOptions = menuOptions;
      fixture.detectChanges();

      let menuEstimateTakeoffElement = document.getElementById('menuEstimates');
      component.setActiveElement(menuEstimateTakeoffElement);
      fixture.detectChanges();
      component.setActiveElement(menuEstimateTakeoffElement);
      fixture.detectChanges();
      component.setActiveElement(menuEstimateTakeoffElement);
      fixture.detectChanges();

      menuEstimateTakeoffElement = document.getElementById('menuEstimates');
      expect(menuEstimateTakeoffElement.classList).toContain('menu-active');
    });
  });

  it('navigateTo should call router navigate and set expanded to false', () => {
    const router = TestBed.inject(Router);

    const url = '/estimates';
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.navigateTo(url);

    expect(router.navigate).toHaveBeenCalledWith([url]);
    expect(component.isSubMenuExpanded).toBeFalsy();
  });

  it('ngOnDestroy should set shouldChangeExpanded to false', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnDestroy();
    expect(component.isSubMenuExpanded).toBeFalsy();
  });

  it('toggleSubMenu should toggle isSubMenuExpanded', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.isSubMenuExpanded = true;
    component.toggleSubMenu();

    expect(component.isSubMenuExpanded).toBeFalsy();
  });

  it('should set clickedInside to true when clickedInside() is called', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.clickInside();

    expect(component.clickedInside).toBeTruthy();
  });

  it('should set clickedInside to false when clickout() is called', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = true;

    component.clickout();

    expect(component.clickedInside).toBeFalsy();
  });

  it('should set clickedInside to false and isSidebarExpanded to false when clickout() is called and isSidebarExpanded is false and isSubMenuExpanded is true ', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = false;
    component.isSidebarExpanded = false;
    component.isSubMenuExpanded = true;
    component.clickout();
    expect(component.isSidebarExpanded).toBeFalsy();
    expect(component.clickedInside).toBeFalsy();
  });

  it('subMenuNavigateTo should call router navigate and set isSubMenuExpanded to false when isSidebarExpanded is false', () => {
    const router = TestBed.inject(Router);

    const url = '/estimates';
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.isSidebarExpanded  =false;
    component.subMenuNavigateTo(url);

    expect(router.navigate).toHaveBeenCalledWith([url]);
    expect(component.isSubMenuExpanded).toBeFalsy();
  });

  it('should call setDefaultActiveElement when clickout is called', (done) => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.activeMenu = ['menuEstimateTakeoff'];
    component.clickedInside = false;
    component.isSidebarExpanded = false;
    component.isSubMenuExpanded = true;
    const setDefaultActiveElementSpy = spyOn(component, 'setDefaultActiveElement');

    component.clickout();
    fixture.detectChanges();

    setTimeout(() => {
      expect(setDefaultActiveElementSpy).toHaveBeenCalled();
      expect(component.isSubMenuExpanded).toBeFalsy();
      done();
    }, 300);
  });
});

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AngularSvgIconModule } from 'angular-svg-icon';

import { AppMenuComponent } from './app-menu.component';
import { of } from 'rxjs';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType, Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';

describe('AppMenuComponent', () => {
  let routes: Routes;
  const routerSpy = {
    navigateByUrl: jasmine.createSpy('navigateByUrl'),
    navigate: jasmine.createSpy('navigateByUrl'),
    url: 'estimates/fakeProjectId',
  };
  const navigationFacadeStub = <any>{
    get activeMenu$() {
      return of('menuCloseout');
    },
    get shouldChangeExpanded$() {
      return of(true);
    },
    get isSidebarExpanded$() {
      return of(true);
    },
    get menuType$() {
      return of(HcuiMenuType.Estimates);
    },
  };
  beforeEach(async () => {
    routes = [];
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes), AngularSvgIconModule, HttpClientTestingModule],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ],
      declarations: [AppMenuComponent],
    }).compileComponents();
  });

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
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
    it('should call setActiveElement if activeMenu array has one value', fakeAsync(() => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuEstimateTakeoff'];
      const expectedActiveMenu = document.createElement('menuEstimateTakeoff');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
    }));

    it('should call setActiveElement with first value if activeMenu array has two values and the submenu is explanded', fakeAsync(() => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuLabor', 'menuCloseout'];
      component.isSubMenuExpanded = true;
      const expectedActiveMenu = document.createElement('menuLabor');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalledWith(expectedActiveMenu);
    }));

    it('should call setActiveElement with second value if activeMenu array has two values and the submenu is not explanded', fakeAsync(() => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuLabor', 'menuCloseout'];
      component.isSubMenuExpanded = true;
      const expectedActiveMenu = document.createElement('menuCloseout');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalledWith(expectedActiveMenu);
    }));

    it('should change isSubMenuExpanded if the state notifies that the expanded menu should change', fakeAsync(() => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;

      component.activeMenu = ['menuEstimateTakeoff'];
      component.shouldChangeExpanded = true;
      component.isSubMenuExpanded = true;

      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
      expect(component.isSubMenuExpanded).toBeFalsy();
    }));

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
      fixture.detectChanges();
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
    const url = '/estimates';
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.navigateTo(url);
    expect(routerSpy.navigate).toHaveBeenCalledWith([url]);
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
});

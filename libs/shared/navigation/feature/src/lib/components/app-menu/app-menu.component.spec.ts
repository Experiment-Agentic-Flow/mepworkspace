import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { using } from 'jasmine-test-cases';
import { Menu } from '@hcworkspace/shared/navigation/model';
import { MenuOptions } from '../menu/menu-options';

import { AppMenuComponent } from './app-menu.component';

describe('AppMenuComponent', () => {
  let component: AppMenuComponent;
  let fixture: ComponentFixture<AppMenuComponent>;
  let routes: Routes;
  const routerSpy = {
    navigateByUrl: jasmine.createSpy('navigateByUrl'),
    navigate: jasmine.createSpy('navigateByUrl'),
    url: 'estimates/fakeProjectId',
  };
  beforeEach(async () => {
    routes = [];
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes), AngularSvgIconModule, HttpClientTestingModule],
      providers: [{ provide: Router, useValue: routerSpy }],
      declarations: [AppMenuComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set expanded when call toggleExpanded method', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.expanded).toBeFalsy();
    component.toggleExpanded();
    expect(component.expanded).toBeTruthy();
  });

  describe('setDefaultActiveElement', () => {
    using
      .cases(
        ['estimates'],
        ['drawings'],
        ['systems'],
        ['takeoff'],
        ['ticksheet'],
        ['search'],
        ['closeout'],
        ['attachments'],
        ['projects'],
        ['mydistributors'],
        ['noproject']
      )
      .it('should call setActiveElement if activeItem has estimates value', (value) => {
        const fixture = TestBed.createComponent(AppMenuComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.activeMenuItem = value;

        const setActiveSpy = spyOn(component, 'setActiveElement');

        component.setDefaultActiveElement();

        expect(setActiveSpy).toHaveBeenCalled();
      });

    using
      .cases('graphical-takeoff', 'search', 'custom-item', 'favorites', 'audit-trail', 'summary', 'mycontent')
      .it('should call setActiveElement if activeItem has estimates value', (value) => {
        const fixture = TestBed.createComponent(AppMenuComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.activeMenuItem = value;
        const setActiveSpy = spyOn(component, 'setActiveElement');

        component.setDefaultActiveElement();

        expect(setActiveSpy).toHaveBeenCalled();
      });

    using
      .cases('sites', 'contacts', 'labor', 'general-expenses', 'rental-equipment', 'sub-contractors', 'final-pricing')
      .it('should call setActiveElement if activeItem has estimates value', (value) => {
        const fixture = TestBed.createComponent(AppMenuComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.activeMenuItem = value;
        const setActiveSpy = spyOn(component, 'setActiveElement');

        component.setDefaultActiveElement();

        expect(setActiveSpy).toHaveBeenCalled();
      });

    it('should NOT call setActiveElement if activeItem is invalid', () => {
      component.activeMenuItem = 'invalid';
      const setActiveSpy = spyOn(component, 'setActiveElement');

      component.setDefaultActiveElement();

      expect(setActiveSpy).not.toHaveBeenCalled();
    });

    using
      .cases('labor', 'general-expenses', 'rental-equipment', 'sub-contractors', 'final-pricing')
      .it('should call setActiveElement for submenu when is expanded', (value) => {
        const fixture = TestBed.createComponent(AppMenuComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        component.activeMenuItem = value;
        component.expanded = true;
        const setActiveSpy = spyOn(component, 'setActiveElement');

        component.setDefaultActiveElement();

        expect(setActiveSpy).toHaveBeenCalled();
      });

    it('should add projectId route to activeItemConfigurations when navigating to estimates/projectId ', fakeAsync(() => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenuItem = 'fakeProjectId';
      const lenghtBefore = component.activeItemConfigs.length;
      fixture.detectChanges();
      tick(500);
      const lenghtAfter = component.activeItemConfigs.length;

      expect(
        component.activeItemConfigs.some(function (c) {
          return c.route === 'fakeProjectId';
        })
      ).toBe(true);
      expect(lenghtAfter).toBeGreaterThan(lenghtBefore);
    }));

    it('should not add projectId route to activeItemConfigurations when navigating to estimates/projectId if it already exists', fakeAsync(() => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenuItem = 'fakeProjectId';
      component.activeItemConfigs.push({
        route: 'fakeProjectId',
        menuItemIds: ['menuEstimates'],
      });
      const lenghtBefore = component.activeItemConfigs.length;
      fixture.detectChanges();
      tick(500);
      const lenghtAfter = component.activeItemConfigs.length;

      expect(
        component.activeItemConfigs.some(function (c) {
          return c.route === 'fakeProjectId';
        })
      ).toBe(true);
      expect(lenghtBefore).toEqual(lenghtAfter);
    }));
  });

  describe('setActiveElement', () => {
    it('should change active element from EstimateTakeoff to Summary', () => {
      const menuTopItems: Menu[] = [];
      const menuEstimates = new Menu();
      menuEstimates.text = 'leftNavigation.estimates';
      menuEstimates.link = '/estimates';
      menuEstimates.icon = 'icon-estimates.svg';
      menuEstimates.items = [];
      menuEstimates.id = 'menuEstimates';
      menuTopItems.push(menuEstimates);

      const menuSummary = new Menu();
      menuSummary.text = 'leftNavigation.Summary';
      menuSummary.link = '/Summary';
      menuSummary.icon = 'icon-Summary.svg';
      menuSummary.items = [];
      menuSummary.id = 'menuSummary';
      menuTopItems.push(menuSummary);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const menuOptions: MenuOptions = new MenuOptions();
      menuOptions.menuTop = menuTopItems;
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
      const menuEstimates = new Menu();
      menuEstimates.text = 'leftNavigation.estimates';
      menuEstimates.link = '/estimates';
      menuEstimates.icon = 'icon-estimates.svg';
      menuEstimates.items = [];
      menuEstimates.id = 'menuEstimates';
      menuTopItems.push(menuEstimates);

      const menuSummary = new Menu();
      menuSummary.text = 'leftNavigation.Summary';
      menuSummary.link = '/Summary';
      menuSummary.icon = 'icon-Summary.svg';
      menuSummary.items = [];
      menuSummary.id = 'menuSummary';
      menuTopItems.push(menuSummary);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      const menuOptions: MenuOptions = new MenuOptions();
      menuOptions.menuTop = menuTopItems;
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
    expect(component.expanded).toBeFalsy();
  });
});

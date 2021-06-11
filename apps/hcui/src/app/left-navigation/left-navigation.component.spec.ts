import { Estimate } from './../../../../../libs/hcui/estimates/data-access/src/lib/models/estimate';
import { AppMenuComponent } from './../app-menu/app-menu.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, ActivationEnd, NavigationEnd, Router, Routes } from '@angular/router';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { MenuOptions } from '../menu/menu-options';
import { MenuType } from '../menu/menu-type';

import { LeftNavigationComponent } from './left-navigation.component';
import { of } from 'rxjs';
import { Menu } from '../menu/menu';
import { cold } from 'jasmine-marbles';

describe('LeftNavigationComponent', () => {
  let component: LeftNavigationComponent;
  let fixture: ComponentFixture<LeftNavigationComponent>;
  const menuConfigFactoryStub = {
    getMenuOptions(type: MenuType) {},
  };
  const snapshot: ActivatedRouteSnapshot = {
    data: { menuType: MenuType.Estimates },
    url: null,
    queryParams: null,
    params: null,
    component: null,
    fragment: '',
    routeConfig: null,
    firstChild: null,
    children: null,
    outlet: null,
    get paramMap() {
      return null;
    },
    get pathFromRoot() {
      return null;
    },
    get root() {
      return null;
    },
    get queryParamMap() {
      return null;
    },
    toString() {
      return null;
    },
    get parent() {
      return null;
    },
  };
  snapshot.data = { menuType: MenuType.Estimates };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LeftNavigationComponent, AppMenuComponent],
      providers: [
        { provide: MenuConfigFactory, useFactory: () => menuConfigFactoryStub },
        {
          provide: Router,
          useValue: {
            events: of(new ActivationEnd(snapshot)),
            url: 'test/estimates',
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeftNavigationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display an error message when the menutype is not defined and enviroment is dev', () => {
    component.currentMenuType = undefined;
    component.setMenuOptions();
    const emissions = [];
    component.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop).toEqual(undefined);
    expect(emissions[0].menuBottom).toEqual(undefined);
    expect(emissions[0].noMenuMessage).toEqual(
      'The MenuType is not defined. Please set the MenuType property in app.routing.ts for the current route.'
    );
  });

  it('should display overview menu when the menuType is Home', () => {
    const menuConfigFactoryStub = TestBed.inject(MenuConfigFactory);
    const menuTopItems: Menu[] = [];
    const menuEstimates = new Menu();
    menuEstimates.text = 'leftNavigation.estimates';
    menuEstimates.link = '/estimates';
    menuEstimates.icon = 'icon-estimates.svg';
    menuEstimates.items = [];
    menuEstimates.id = 'menuEstimates';
    menuTopItems.push(menuEstimates);
    const menuOptions = new MenuOptions();
    menuOptions.menuTop = menuTopItems;
    menuOptions.menuBottom = [];

    const menuConfigFactoryStubSpy = spyOn(menuConfigFactoryStub, 'getMenuOptions').and.returnValue(
      cold('a', { a: menuOptions })
    );
    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    component.menuType = MenuType.Home;
    component.setMenuOptions();

    component.menuOptions$.subscribe((v) => {
      expect(v.menuTop.length).toEqual(1);
      expect(v.menuBottom.length).toEqual(0);
      expect(v.noMenuMessage).toEqual(undefined);
    });
    expect(menuConfigFactoryStubSpy).toHaveBeenCalledWith(MenuType.Home);
  });

  it('should display estimates menu when the menuType is Estimates', () => {
    const menuConfigFactoryStub = TestBed.inject(MenuConfigFactory);
    const menuTopItems: Menu[] = [];
    const menuEstimates = new Menu();
    menuEstimates.text = 'leftNavigation.estimates';
    menuEstimates.link = '/estimates';
    menuEstimates.icon = 'icon-estimates.svg';
    menuEstimates.items = [];
    menuEstimates.id = 'menuEstimates';
    menuTopItems.push(menuEstimates);
    const menuOptions = new MenuOptions();
    menuOptions.menuTop = menuTopItems;
    menuOptions.menuBottom = [];

    const menuConfigFactoryStubSpy = spyOn(menuConfigFactoryStub, 'getMenuOptions').and.returnValue(
      cold('a', { a: menuOptions })
    );
    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    component.menuType = MenuType.Estimates;
    component.setMenuOptions();

    component.menuOptions$.subscribe((v) => {
      expect(v.menuTop.length).toEqual(1);
      expect(v.menuBottom.length).toEqual(0);
      expect(v.noMenuMessage).toEqual(undefined);
    });
    expect(menuConfigFactoryStubSpy).toHaveBeenCalledWith(MenuType.Estimates);
  });
});

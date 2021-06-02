import { AppMenuComponent } from './../app-menu/app-menu.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, Routes } from '@angular/router';
import { cold } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { Menu } from '../menu/menu';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { MenuOptions } from '../menu/menu-options';
import { MenuType } from '../menu/menu-type';

import { LeftNavigationComponent } from './left-navigation.component';
import { of } from 'rxjs';

describe('LeftNavigationComponent', () => {
  let component: LeftNavigationComponent;
  let fixture: ComponentFixture<LeftNavigationComponent>;
  let routes: Routes;
  const menuConfigFactoryStub = {
    getMenuOptions(type: MenuType) {},
  };

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      declarations: [LeftNavigationComponent, AppMenuComponent],
      providers: [
        { provide: MenuConfigFactory, useFactory: () => menuConfigFactoryStub },
        {
          provide: Router,
          useValue: {
            events: of(new NavigationEnd(0, '/estimates', '/estimates')),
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

  using
    .cases(['estimates', 'contracts', 'mycontent', 'sites', 'contacts'])
    .it('should get the home menu when you call setMenuOptions  method  with the route ', (route: string) => {
      const menuConfigFactoryStub = TestBed.inject(MenuConfigFactory);
      let menuTopItems: Menu[] = [];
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
      component.setMenuOptions(route);
      expect(menuConfigFactoryStubSpy).toHaveBeenCalledWith(MenuType.Home);
    });

  using
    .cases([
      'drawings',
      'systems',
      'takeoff',
      'ticksheet',
      'graphical-takeoff',
      'estimate-takeoff',
      'summary',
      'quick',
      'audit-trail',
      'custom-item',
      'search',
      'labor',
      'generalExpenses',
      'rentalEquipment',
      'subContractors',
      'finalPricing',
      'closeout',
    ])
    .it('should get the estimates menu when you call setMenuOptions  method  with the route ', (route: string) => {
      const menuConfigFactoryStub = TestBed.inject(MenuConfigFactory);
      let menuTopItems: Menu[] = [];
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
      component.setMenuOptions(route);
      expect(menuConfigFactoryStubSpy).toHaveBeenCalledWith(MenuType.Estimates);
    });
});

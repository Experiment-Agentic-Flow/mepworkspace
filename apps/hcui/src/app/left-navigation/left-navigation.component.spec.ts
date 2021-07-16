import { MenuType } from '@hcworkspace/data-models/estimate-models';
import { AppMenuComponent } from './../app-menu/app-menu.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { MenuOptions } from '../menu/menu-options';

import { LeftNavigationComponent } from './left-navigation.component';
import { Menu } from '../menu/menu';
import { cold } from 'jasmine-marbles';

describe('LeftNavigationComponent', () => {
  let component: LeftNavigationComponent;
  let fixture: ComponentFixture<LeftNavigationComponent>;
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

  it('should set activeMenuItem when activeMenu is set',() => {
    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();
    subject.activeMenu ="Estimates";
    expect(subject.activeMenuItem).toBe("Estimates");
  });
});

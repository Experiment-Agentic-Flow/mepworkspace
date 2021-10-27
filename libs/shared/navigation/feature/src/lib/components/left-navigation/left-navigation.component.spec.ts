import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HcuiMenuType, Menu } from '@hcworkspace/shared/navigation/model';
import { cold } from 'jasmine-marbles';

//import { AppMenuComponent } from './../app-menu/app-menu.component';
import { LeftNavigationComponent } from './left-navigation.component';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

describe('LeftNavigationComponent', () => {
  let component: LeftNavigationComponent;
  let fixture: ComponentFixture<LeftNavigationComponent>;
  const menuConfigFactoryStub = {
    getMenuOptions(type: HcuiMenuType) {},
  };
  const navigationFacadeStub = <any>{
    get menuType$() {
      return of(HcuiMenuType.Estimates);
    },
  };

  beforeEach(async () => {
    const config: NavigationConfig = <any>{};
    config.isDevelopment = true;
    await TestBed.configureTestingModule({
      //declarations: [LeftNavigationComponent, AppMenuComponent],
      declarations: [LeftNavigationComponent],
      providers: [
        //{ provide: StateService, useFactory: () => stateServiceStub },
        { provide: NavigationConfig, useFactory: () => config },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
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
    const config: NavigationConfig = TestBed.inject(NavigationConfig);
    config.isDevelopment = true;
    component.setMenuOptions(undefined);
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

  // it('should display overview menu when the menuType is Home', () => {
  //   const menuConfigFactoryStub = TestBed.inject(MenuConfigFactory);
  //   const menuTopItems: Menu[] = [];
  //   const menuEstimates = new Menu();
  //   menuEstimates.text = 'leftNavigation.estimates';
  //   menuEstimates.link = '/estimates';
  //   menuEstimates.icon = 'icon-estimates.svg';
  //   menuEstimates.items = [];
  //   menuEstimates.id = 'menuEstimates';
  //   menuTopItems.push(menuEstimates);
  //   const menuOptions = new MenuOptions();
  //   menuOptions.menuTop = menuTopItems;
  //   menuOptions.menuBottom = [];

  //   const menuConfigFactoryStubSpy = spyOn(menuConfigFactoryStub, 'getMenuOptions').and.returnValue(
  //     cold('a', { a: menuOptions })
  //   );
  //   const fixture = TestBed.createComponent(LeftNavigationComponent);
  //   const component = fixture.componentInstance;
  //   component.menuType = HcuiMenuType.Home;
  //   component.setMenuOptions();

  //   component.menuOptions$.subscribe((v) => {
  //     expect(v.menuTop.length).toEqual(1);
  //     expect(v.menuBottom.length).toEqual(0);
  //     expect(v.noMenuMessage).toEqual(undefined);
  //   });
  //   expect(menuConfigFactoryStubSpy).toHaveBeenCalledWith(HcuiMenuType.Home);
  // });

  // it('should display estimates menu when the menuType is Estimates', () => {
  //   const menuConfigFactoryStub = TestBed.inject(MenuConfigFactory);
  //   const menuTopItems: Menu[] = [];
  //   const menuEstimates = new Menu();
  //   menuEstimates.text = 'leftNavigation.estimates';
  //   menuEstimates.link = '/estimates';
  //   menuEstimates.icon = 'icon-estimates.svg';
  //   menuEstimates.items = [];
  //   menuEstimates.id = 'menuEstimates';
  //   menuTopItems.push(menuEstimates);
  //   const menuOptions = new MenuOptions();
  //   menuOptions.menuTop = menuTopItems;
  //   menuOptions.menuBottom = [];

  //   const menuConfigFactoryStubSpy = spyOn(menuConfigFactoryStub, 'getMenuOptions').and.returnValue(
  //     cold('a', { a: menuOptions })
  //   );
  //   const fixture = TestBed.createComponent(LeftNavigationComponent);
  //   const component = fixture.componentInstance;
  //   component.menuType = HcuiMenuType.Estimates;
  //   component.setMenuOptions();

  //   component.menuOptions$.subscribe((v) => {
  //     expect(v.menuTop.length).toEqual(1);
  //     expect(v.menuBottom.length).toEqual(0);
  //     expect(v.noMenuMessage).toEqual(undefined);
  //   });
  //   expect(menuConfigFactoryStubSpy).toHaveBeenCalledWith(HcuiMenuType.Estimates);
  // });
});

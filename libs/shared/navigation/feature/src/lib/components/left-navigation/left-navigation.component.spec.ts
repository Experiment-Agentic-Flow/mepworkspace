import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockComponent, MockProvider } from 'ng-mocks';
import { of } from 'rxjs';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { AppMenuComponent } from '../app-menu/app-menu.component';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';
import { HcuiMenuType, Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { LeftNavigationComponent } from './left-navigation.component';

describe('LeftNavigationComponent', () => {
  let component: LeftNavigationComponent;
  let fixture: ComponentFixture<LeftNavigationComponent>;
  const navigationFacadeStub = <any>{
    get menuType$() {
      return of(HcuiMenuType.Estimates);
    },
  };

  beforeEach(async () => {
    const config: NavigationConfig = <any>{};
    config.isDevelopment = true;

    await TestBed.configureTestingModule({
      declarations: [LeftNavigationComponent, MockComponent(AppMenuComponent)],
      providers: [
        { provide: NavigationConfig, useFactory: () => config },
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () =>
            MockProvider(NAVIGATION_STATE_SERVICE, {
              menuOptions$: of({
                menuTop: [],
                menuBottom: [],
              }),
            }),
        },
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

  it('should display estimates menu when the menuType is Estimates', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    const menuTopItems: Menu[] = [];
    const menuEstimates: Menu = {
      text: 'leftNavigation.estimates',
      link: '/estimates',
      icon: 'icon-estimates.svg',
      items: [],
      id: 'menuEstimates',
    };
    menuTopItems.push(menuEstimates);

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: [],
    };
    stateService.menuOptions$ = of(menuOptions);

    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    component.setMenuOptions(HcuiMenuType.Estimates);

    component.menuOptions$.subscribe((v) => {
      expect(v.menuTop.length).toEqual(1);
      expect(v.menuBottom.length).toEqual(0);
      expect(v.noMenuMessage).toEqual(undefined);
    });
  });
});

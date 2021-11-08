import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType, Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MockComponent, MockProvider, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';
import { AppMenuComponent } from '../app-menu/app-menu.component';
import { LeftNavigationComponent } from './left-navigation.component';

describe('LeftNavigationComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LeftNavigationComponent, MockComponent(AppMenuComponent)],
      providers: [
        {
          provide: NavigationConfig,
          useFactory: () => MockService(NavigationConfig, { isDevelopment: true }),
        },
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
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, { menuType$: of(HcuiMenuType.Estimates), isMenuTypeLoaded$: EMPTY }),
        },
        {
          provide: Router,
          useValue: { url: 'test/estimates' },
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should not call setMenuOptions is menu type is not loaded', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isMenuTypeLoaded$ = of(false);
    navigationFacade.menuType$ = of(HcuiMenuType.Estimates);

    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    const setMenuOptionsSpy = spyOn(component, 'setMenuOptions').and.callFake(() => {});
    fixture.detectChanges();

    expect(setMenuOptionsSpy).not.toHaveBeenCalled();
  });

  it('should call setMenuOptions if menu type is loaded', () => {
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.isMenuTypeLoaded$ = of(true);
    navigationFacade.menuType$ = of(HcuiMenuType.Estimates);

    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    const setMenuOptionsSpy = spyOn(component, 'setMenuOptions').and.callFake(() => {});
    fixture.detectChanges();

    expect(setMenuOptionsSpy).toHaveBeenCalled();
  });

  it('should display an error message when the menutype is not defined and enviroment is dev', () => {
    const config: NavigationConfig = TestBed.inject(NavigationConfig);
    config.isDevelopment = true;

    const fixture = TestBed.createComponent(LeftNavigationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.setMenuOptions(undefined);

    const emits = [];
    component.menuOptions$.subscribe((menuOptions) => {
      emits.push(menuOptions);
    });

    expect(emits[0].menuTop).toEqual(undefined);
    expect(emits[0].menuBottom).toEqual(undefined);
    expect(emits[0].noMenuMessage).toEqual(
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

    const emits = [];
    component.menuOptions$.subscribe((menuOptions) => {
      emits.push(menuOptions);
    });

    expect(emits[0].menuTop.length).toEqual(1);
    expect(emits[0].menuBottom.length).toEqual(0);
    expect(emits[0].noMenuMessage).toEqual(undefined);
  });
});

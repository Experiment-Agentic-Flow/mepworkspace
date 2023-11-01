import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AppMenuComponent } from './app-menu.component';

describe('AppMenuComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, AngularSvgIconModule.forRoot(), HttpClientTestingModule],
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
              menuType$: of('Estimates'),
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
    component.expandedMenu = 'menu';

    const setDefaultActiveElementSpy = spyOn(component, 'setDefaultActiveElement');

    component.toggleSubMenu('sub-menu');
    fixture.detectChanges();

    setTimeout(() => {
      expect(setDefaultActiveElementSpy).toHaveBeenCalled();
      expect(component.expandedMenu).toBeFalsy();
      done();
    }, 300);
  });

  describe('setDefaultActiveElement', () => {
    it('should set active element if activeMenu array has one value', () => {
      const expectedActiveMenu = document.createElement('menuEstimateTakeoff');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuEstimateTakeoff'];

      component.setDefaultActiveElement();

      expect(component.element).toEqual(expectedActiveMenu);
    });

    it('should set active element with first value if activeMenu array has two values and the submenu is expanded', () => {
      const expectedActiveMenu = document.createElement('menuLabor');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuLabor', 'menuCloseout'];
      component.expandedMenu = 'menuCloseout';

      component.setDefaultActiveElement();

      expect(component.element).toEqual(expectedActiveMenu);
    });

    it('should set active element with second value if activeMenu array has two values and the submenu is not expanded', () => {
      const expectedActiveMenu = document.createElement('menuCloseout');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(expectedActiveMenu);

      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuLabor', 'menuCloseout'];
      component.expandedMenu = undefined;

      component.setDefaultActiveElement();

      expect(component.element).toEqual(expectedActiveMenu);
    });

    it('should change expandedMenu if the state notifies that the expanded menu should change', () => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = ['menuEstimateTakeoff'];
      component.shouldChangeExpanded = true;
      component.expandedMenu = 'menu';

      component.setDefaultActiveElement();

      expect(component.expandedMenu).toBeFalsy();
    });

    it('should not set active element if activeItem is undefined', () => {
      const fixture = TestBed.createComponent(AppMenuComponent);
      const component = fixture.componentInstance;
      component.activeMenu = undefined;

      component.setDefaultActiveElement();

      expect(component.element).toBeNull();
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
    expect(component.expandedMenu).toBeFalsy();
  });

  it('ngOnDestroy should set shouldChangeExpanded to false', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnDestroy();
    expect(component.expandedMenu).toBeFalsy();
  });

  it('toggleSubMenu should set expandedMenu to the toggled menu if they are different', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.expandedMenu = 'menu';
    component.toggleSubMenu('sub-menu');

    expect(component.expandedMenu).toEqual('sub-menu');
  });

  it('toggleSubMenu should set expandedMenu to undefined if the toggled menu is the same as the expandedMenu', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    const toggledMenu = 'menu'
    component.expandedMenu = toggledMenu;
    component.toggleSubMenu(toggledMenu);

    expect(component.expandedMenu).toBeFalsy();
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

  it('should set clickedInside to false and isSidebarExpanded to false when clickout() is called and isSidebarExpanded is false and expandedMenu is true ', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.clickedInside = false;
    component.isSidebarExpanded = false;
    component.expandedMenu = 'menu';
    component.clickout();
    expect(component.isSidebarExpanded).toBeFalsy();
    expect(component.clickedInside).toBeFalsy();
  });

  it('subMenuNavigateTo should call router navigate and set expandedMenu to false when isSidebarExpanded is false', () => {
    const router = TestBed.inject(Router);

    const url = '/estimates';
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.isSidebarExpanded = false;
    component.subMenuNavigateTo(url);

    expect(router.navigate).toHaveBeenCalledWith([url]);
    expect(component.expandedMenu).toBeFalsy();
  });

  it('should call setDefaultActiveElement when clickout is called', (done) => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    const component = fixture.componentInstance;
    component.activeMenu = ['menuEstimateTakeoff'];
    component.clickedInside = false;
    component.isSidebarExpanded = false;
    component.expandedMenu = 'menu';
    const setDefaultActiveElementSpy = spyOn(component, 'setDefaultActiveElement');

    component.clickout();
    fixture.detectChanges();

    setTimeout(() => {
      expect(setDefaultActiveElementSpy).toHaveBeenCalled();
      expect(component.expandedMenu).toBeFalsy();
      done();
    }, 300);
  });
});

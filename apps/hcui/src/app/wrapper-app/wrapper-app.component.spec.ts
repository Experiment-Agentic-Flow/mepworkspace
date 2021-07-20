import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';

import { WrapperAppComponent } from './wrapper-app.component';
import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MenuType, TopBarElements } from '@hcworkspace/data-models/estimate-models';

@Component({ selector: 'mep-root', template: '' })
class AppStubComponent {
  @Input() topBarElements: TopBarElements;
}
@Component({ selector: 'mep-new-layout', template: '' })
class NewLayoutStubComponent {}
@Component({ template: '' })
class StubComponent {}

describe('WrapperAppComponent', () => {
  let component: WrapperAppComponent;
  let fixture: ComponentFixture<WrapperAppComponent>;
  let routes: Routes;
  const routesWithoutSidebar = ['/customers', '/eula/download', '/eula'];
  const routesWithMarginTop = ['/drawings', '/systems'];

  beforeEach(async () => {
    const licenseFacadeStub: LicenseFacade = <any>{
      get featureNewApplicationNavigation$() {
        return EMPTY;
      },
      get flagsLoaded$() {
        return EMPTY;
      },
    };

    const activatedRouteStub: ActivatedRoute = <any>{
      firstChild: {
        firstChild: {
          snapshot: {
            data: {
              get topBarElements() {
                return null;
              },
              get menuType() {
                return null;
              },
            },
          },
        },
      },
    };

    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      {
        path: 'eula',
        component: StubComponent,
        data: {
          menuType : MenuType.Home,
          topBarElements: <TopBarElements>{
            isGainsightIconHidden: true,
            isSettingsCogHidden: true,
            isMenuIconAndEstimateNameHidden: true,
          },
        },
      },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent },
      { path: 'estimate-takeoff', component: StubComponent, data: { menuType: MenuType.Estimates } },
      {
        path: 'eula/download',
        component: StubComponent,
        data: {
          topBarElements: <TopBarElements>{
            isGainsightIconHidden: false,
            isSettingsCogHidden: false,
            isMenuIconAndEstimateNameHidden: true,
          },
        },
      },
      { path: 'systems', component: StubComponent },
      { path: 'drawings', component: StubComponent },
      { path: 'companysettings', component: StubComponent },
      { path: 'apiError', component: StubComponent },
    ];
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes)],
      declarations: [WrapperAppComponent, AppStubComponent, NewLayoutStubComponent],
      providers: [
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the newLayout parameter to true if the NewApplicationNavigation flag is present', async (done) => {
    const router: Router = TestBed.inject(Router);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(component).toBeTruthy();
      expect(component.isNewLayout).toEqual(true);
      done();
    });
  });

  it('should set the newLayout parameter to false if the NewApplicationNavigation flag is not present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.isNewLayout).toEqual(false);
  });

  routesWithoutSidebar.forEach((route) => {
    it('should set isSidebarShown to false when route is ${route}`, async (done)', async (done) => {
      const router: Router = TestBed.inject(Router);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
      fixture = TestBed.createComponent(WrapperAppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]).then(() => {
        expect(component.isSidebarShown).toEqual(false);
        done();
      });
    });
  });

  routesWithMarginTop.forEach((route) => {
    it(`should set isMarginTopShown to true when route is ${route}`, async (done) => {
      const router: Router = TestBed.inject(Router);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
      fixture = TestBed.createComponent(WrapperAppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]).then(() => {
        expect(component.isMarginTopShown).toEqual(true);
        done();
      });
    });
  });

  it('should set the body height to 100% if the NewApplicationNavigation flag is present', async (done) => {
    const router: Router = TestBed.inject(Router);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(component.isSidebarShown).toEqual(true);
      expect(document.body.style.height).toEqual('100%');
      done();
    });
  });

  it('should set the body height to regular value if the NewApplicationNavigation flag is not present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(false));

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(document.body.style.height).toEqual('calc(100% - 164px)');
  });

  it('should set topBarElements and menuType for specific route', async (done) => {
    const router: Router = TestBed.inject(Router);
    const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
    spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'topBarElements').and.returnValue({
      isGainsightIconHidden: true,
      isSettingsCogHidden: true,
      isMenuIconAndEstimateNameHidden: true,
    });
    spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'menuType').and.returnValue(MenuType.Home);
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/eula']).then(() => {
      expect(component.topBarElements).toEqual(<TopBarElements>{
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
      });
      expect(component.activeMenuType).toEqual(MenuType.Home);
      done();
    });
  });

  it('should set topBarElements and menuType to undefined if the route has no data', async (done) => {
    const router: Router = TestBed.inject(Router);
    const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
    (activatedRoute as any).firstChild.firstChild.snapshot.data = undefined;

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/drawings']).then(() => {
      expect(component.topBarElements).toBeUndefined();
      expect(component.activeMenuType).toBeUndefined();
      done();
    });
  });

  it('should set topBarElements and menuType to undefined if the activatedRoute has no child', async (done) => {
    const router: Router = TestBed.inject(Router);
    const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
    (activatedRoute as any).firstChild = undefined;

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/drawings']).then(() => {
      expect(component.topBarElements).toBeUndefined();
      expect(component.activeMenuType).toBeUndefined();
      done();
    });
  });

  it('ngOnDestroy() should set isAlive to false', () => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;

    expect(component.isAlive).toBeTruthy();

    component.ngOnDestroy();

    expect(component.isAlive).toBeFalsy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';

import { WrapperAppComponent } from './wrapper-app.component';
import { Component } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

@Component({ selector: 'mep-root', template: '' })
class AppStubComponent {}
@Component({ selector: 'mep-new-layout', template: '' })
class NewLayoutStubComponent {}
@Component({ template: '' })
class StubComponent {}

describe('WrapperAppComponent', () => {
  let component: WrapperAppComponent;
  let fixture: ComponentFixture<WrapperAppComponent>;
  let routes: Routes;

  beforeEach(async () => {
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'eula', component: StubComponent },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent },
      { path: 'eula/download', component: StubComponent },
      { path: 'companysettings', component: StubComponent },
    ];

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureNewApplicationNavigation$() {
        return EMPTY;
      }
    };

    await TestBed.configureTestingModule({
      imports:[RouterTestingModule.withRoutes(routes)],
      declarations: [WrapperAppComponent, AppStubComponent, NewLayoutStubComponent],
      providers: [
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the newLayout parameter to true if the NewApplicationNavigation flag is present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.isNewLayout).toEqual(true);
  });

  it('should set the newLayout parameter to false if the NewApplicationNavigation flag is not present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(false));

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.isNewLayout).toEqual(false);
  });

  it('should set the body height to 100% if the NewApplicationNavigation flag is present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(document.body.style.height).toEqual("100%");
  });

  it('should set the body height to regular value if the NewApplicationNavigation flag is not present', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(false));

    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(document.body.style.height).toEqual("calc(100% - 164px)");
  });

  it('ngOnDestroy() should set isAlive to false', () => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;

    expect(component.isAlive).toBeTruthy();

    component.ngOnDestroy();

    expect(component.isAlive).toBeFalsy();
  });

  ['/customers', '/region', '/eula'].forEach((route) => {
    it(`should hide logo, gainsight, and settings cog when route url is ${route}`, async (done) => {
      const router: Router = TestBed.inject(Router);
      fixture = TestBed.createComponent(WrapperAppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]).then(() => {
        expect(component.isMenuIconAndEstimateNameHidden).toBe(true);
        expect(component.isSettingsCogHidden).toBe(true);
        expect(component.isGainsightIconHidden).toBe(true);
        done();
      });
    });
  });

  it('should show logo, gainsight, and settings cog when route url is not /region, /eula or /customers', async (done) => {
    const router: Router = TestBed.inject(Router);
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(component.isMenuIconAndEstimateNameHidden).toBe(false);
      expect(component.isSettingsCogHidden).toBe(false);
      expect(component.isGainsightIconHidden).toBe(false);
      done();
    });
  });

  ['/eula/download', '/companysettings'].forEach((route) => {
    it(`should hide menu icon, estimate name and display gainsight, settings cog when route url is ${route}`, async (done) => {
      const router: Router = TestBed.inject(Router);
      fixture = TestBed.createComponent(WrapperAppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]).then(() => {
        expect(component.isMenuIconAndEstimateNameHidden).toBe(true);
        expect(component.isSettingsCogHidden).toBe(false);
        expect(component.isGainsightIconHidden).toBe(false);
        done();
      });
    });
  });
});

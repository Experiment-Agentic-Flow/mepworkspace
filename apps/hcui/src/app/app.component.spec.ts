import { Title } from '@angular/platform-browser';
import { MepAuthConfigService } from 'libs/mepauthenticate/src/lib/config/MepAuthConfigService';
import { NavigationService } from './services/navigation.service';
import { TestBed, async, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { Router, Routes } from '@angular/router';
import { LoggerConfigService } from '@hcworkspace/logger';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { DataPersistence } from '@nrwl/nx';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { HttpClientModule } from '@angular/common/http';

@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData$;
  @Input() showTopNav;
}

@Component({ selector: 'mep-settings-menu', template: '' })
class SettingsMenuStubComponent { }

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

@Component({ selector: 'hotkeys-cheatsheet', template: '' })
class CheatSheetStubComponent { }

@Component({ template: '' })
class StubComponent { }

describe('AppComponent', () => {
  let subject: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let routes: Routes;

  beforeEach(async(() => {
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      { path: 'eula', component: StubComponent },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent }
    ];

    const storeStub = {
      select: () => of(),
      dispatch: () => { },
      pipe: () => of()
    };
    const navigationServiceStub: NavigationService = <any>{
      get menuItems$() {
        return;
      }
    };
    const titleServiceStub: Title = <any>{
      setTitle() { }
    };
    const authFacadeStub: AuthFacade = <any>{
      get sessionToken$() {
        return of('token123');
      },
      get isLogRocketEnabled$() {
        return of(true);
      }
    };
    const customerFacadeStub: CustomerFacade = <any>{
      get sku$() {
        return of(null);
      }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        FeatureToggleModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        AppComponent,
        MepParentNavStubComponent,
        BusyStubDirective,
        SettingsMenuStubComponent,
        CheatSheetStubComponent,
        StubComponent
      ],
      providers: [
        DataPersistence,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: NavigationService, useFactory: () => navigationServiceStub },
        { provide: Title, useFactory: () => titleServiceStub },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: MepAuthConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the app', () => {
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should set isMenuHidden false when route url is /takeoff', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/takeoff']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  it('should set isMenuHidden false when route url is /ticksheet', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/ticksheet']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  it('should set isMenuHidden true when route url is not /ticksheet or /takeoff', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/region']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(true);
      done();
    });
  });

  it('should set isLogoHidden true, "Trimble" title and icon when route url is /region', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    router.navigate(['/region']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(titleServiceSpy).toHaveBeenCalledWith('Trimble');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.png');
      done();
    });
  });

  it('should set isLogoHidden true, "Trimble" title and icon when route url is /eula', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    router.navigate(['/eula']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(titleServiceSpy).toHaveBeenCalledWith('Trimble');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.png');
      done();
    });
  });

  it('should set isLogoHidden true, "Trimble" title and icon when route url is /customers', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    router.navigate(['/customers']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(titleServiceSpy).toHaveBeenCalledWith('Trimble');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.png');
      done();
    });
  });

  it('should set isLogoHidden false, "TruEst" title and icon when route url is not /region, /eula or /customers and sku is SUB-TRUEST-12M', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SUB-TRUEST-12M'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isLogoHidden).toBe(false);
      expect(titleServiceSpy).toHaveBeenCalledWith('TruEst');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/truestFavicon-32.png');
      done();
    });
  });

  it('should set isLogoHidden false, "TruEst" title and icon when route url is not /region, /eula or /customers and sku is SOF-TRUEST-TRIAL', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SOF-TRUEST-TRIAL'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isLogoHidden).toBe(false);
      expect(titleServiceSpy).toHaveBeenCalledWith('TruEst');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/truestFavicon-32.png');
      done();
    });
  });

  it('should set isLogoHidden false, "Estimation" title and trimble icon when route url is not /region, /eula or /customers and sku is SUB-TRIMMET-BR-12M', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SUB-TRIMMET-BR-12M'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isLogoHidden).toBe(false);
      expect(titleServiceSpy).toHaveBeenCalledWith('Estimation');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.png');
      done();
    });
  });

  it('should set isLogoHidden false, "Estimation" title and trimble icon when route url is not /region, /eula or /customers and sku is SOF-TRIMMET-BR-TRIAL', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SOF-TRIMMET-BR-TRIAL'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isLogoHidden).toBe(false);
      expect(titleServiceSpy).toHaveBeenCalledWith('Estimation');
      expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.png');
      done();
    });
  });

  it('should return TrueEst logo only when sku is SUB-TRUEST-12M and isMenuHidden is false', () => {
    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SUB-TRUEST-12M'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    subject.isMenuHidden = false;
    subject.getHeaderIcon().subscribe(logo => result.push(logo));

    expect(result[0]).toEqual('../assets/images/blueMidBkg_logoOnly.svg');
  });

  it('should return TrueEst logo when sku is SOF-TRUEST-TRIAL and isMenuHidden is true', () => {
    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SOF-TRUEST-TRIAL'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    subject.isMenuHidden = true;
    subject.getHeaderIcon().subscribe(logo => result.push(logo));

    expect(result[0]).toEqual('../assets/images/blueMidBkg_hrz.svg');
  });

  it('should return trimble logo when sku is SUB-TRIMMET-BR-12M', () => {
    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SUB-TRIMMET-BR-12M'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    subject.getHeaderIcon().subscribe(logo => result.push(logo));

    expect(result[0]).toEqual('./assets/images/trimbleLogo.svg');
  });

  it('should return trimble logo when sku is SOF-TRIMMET-BR-TRIAL', () => {
    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SOF-TRIMMET-BR-TRIAL'));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    subject.getHeaderIcon().subscribe(logo => result.push(logo));

    expect(result[0]).toEqual('./assets/images/trimbleLogo.svg');
  });

  it('should return trimble logo when sku is null', () => {
    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of(null));

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    subject.getHeaderIcon().subscribe(logo => result.push(logo));

    expect(result[0]).toEqual('./assets/images/trimbleLogo.svg');
  });
});

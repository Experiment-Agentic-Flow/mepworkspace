import { Title } from '@angular/platform-browser';
import { MepAuthConfigService } from 'libs/mepauthenticate/src/lib/config/MepAuthConfigService';
import { NavigationService } from './services/navigation.service';
import { TestBed, async, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { Router, Routes} from '@angular/router';
import { LoggerConfigService } from '@hcworkspace/logger';
import { AuthFacade } from '@hcworkspace/persist';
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
class SettingsMenuStubComponent {}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

@Component({ selector: 'hotkeys-cheatsheet', template: '' })
class CheatSheetStubComponent {}

@Component({ template: '' })
class StubComponent {}

describe('AppComponent', () => {
  let subject: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let routes: Routes;

  beforeEach(async(() => {
  // let subject = new Subject();
  // let events = subject.asObservable();
  // const routerStub = {
  //    events : events
  // }
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      { path: 'eula', component: StubComponent, data: { title: 'Trimble' } },
      { path: 'region', component: StubComponent, data: { title: 'Trimble' } },
      { path: 'customers', component: StubComponent, data: { title: 'Trimble' } }
    ];

    const storeStub = {
      select: () => of(),
      dispatch: () => {},
      pipe: () => of()
    };
    const navigationServiceStub: NavigationService = <any>{
      get menuItems$() {
        return;
      }
    };
    const titleServiceStub: Title = <any>{
      setTitle() {}
    };
    const authFacadeStub: AuthFacade = <any>{
      get sessionToken$() {
        return of('token123');
      },
      get isLogRocketEnabled$() {
        return of(true);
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: Store, useFactory: () => storeStub },
        { provide: NavigationService, useFactory: () => navigationServiceStub },
        { provide: Title, useFactory: () => titleServiceStub },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: MepAuthConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {} }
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

  it('should set hideMenu false when route url is /takeoff', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/takeoff']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.hideMenu).toBe(false);
      done();
    });
  });

  it('should set hideMenu false when route url is /ticksheet', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/ticksheet']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.hideMenu).toBe(false);
      done();
    });
  });

  it('should set hideMenu true when route url is not /ticksheet or /takeoff', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/region']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.hideMenu).toBe(true);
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
     expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.ico');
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
     expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.ico');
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
     expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/trimbleFavicon.ico');
     done();
    });
  });

  it('should set isLogoHidden false, "TruEst" title and icon when route url is not /region, /eula or /customers', async done => {
    const router: Router = TestBed.get(Router);
    const iconTabSpy = spyOn(document.getElementById("appIcon"), 'setAttribute');
    const title: Title = TestBed.get(Title);
    const titleServiceSpy = spyOn(title, 'setTitle');

    router.navigate(['/takeoff']).then(() => {
     expect(subject.isLogoHidden).toBe(false);
     expect(titleServiceSpy).toHaveBeenCalledWith('TruEst');
     expect(iconTabSpy).toHaveBeenCalledWith('href', './assets/favicons/truestFavicon-32.png');
     done();
    });
  });

//   it('should toggle a busy indicator when app navigation is taking longer than the specified duration', () => {

//     const router = TestBed.get(Router);

//     const scheduler = new TestScheduler((actual, expected) => {
//       expect(actual).toEqual(expected);
//     });

//     // tslint:disable-next-line:no-shadowed-variable
//     scheduler.run(({ hot, expectObservable }) => {

//       // emit navigation start, wait 300ms and then emit navigation end.
//       spyOnProperty(router, 'events').and.returnValue(hot('a 300ms b', { a: new NavigationStart(1, ''), b: new NavigationEnd(1, '', '') }));

//       const fixture = TestBed.createComponent(AppComponent);
//       fixture.detectChanges();

//       expectObservable(fixture.componentInstance.showBusy$).toBe('250ms a 50ms b', { a: true, b: false })
//     });
//   });

//   it('should NOT display a busy indicator if app navigation completes within the specified duration', () => {
//     const router = TestBed.get(Router);

//     const scheduler = new TestScheduler((actual, expected) => {
//       expect(actual).toEqual(expected);
//     });
//     // tslint:disable-next-line:no-shadowed-variable
//     scheduler.run(({ hot, expectObservable }) => {

//       // emit navigation start, wait 100ms and then emit navigation end.
//       spyOnProperty(router, 'events').and.returnValue(hot('a 100ms b', { a: new NavigationStart(1, ''), b: new NavigationEnd(1, '', '') }));

//       const fixture = TestBed.createComponent(AppComponent);
//       fixture.componentInstance.ngOnInit();

//       expectObservable(fixture.componentInstance.showBusy$).toBe('- 100ms (a)', { a: false})
//     });

//   });

//   it('main content div should have margin-top: 50px when menu is hidden', () => {
//     const fixture = TestBed.createComponent(AppComponent);

//     const subject: AppComponent = fixture.debugElement.componentInstance;
//     subject.hideMenu = true;
//     fixture.detectChanges();

//     const mainContent = fixture.debugElement.query(By.css('#main-content'));

//     expect(mainContent.styles['margin-top']).toBe('50px');
//   });

//   it('main content div should have margin-top: 100px when menu is visable', () => {
//     const fixture = TestBed.createComponent(AppComponent);

//     const subject: AppComponent = fixture.debugElement.componentInstance;
//     subject.hideMenu = false;
//     fixture.detectChanges();

//     const mainContent = fixture.debugElement.query(By.css('#main-content'));

//     expect(mainContent.styles['margin-top']).toBe('100px');
//   });
});

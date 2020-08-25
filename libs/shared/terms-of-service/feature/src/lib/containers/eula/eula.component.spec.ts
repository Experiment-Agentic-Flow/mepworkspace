import { PdfViewerModule } from 'ng2-pdf-viewer';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EulaComponent } from './eula.component';
import { DxPopupModule } from 'devextreme-angular';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of, EMPTY } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { By } from '@angular/platform-browser';

describe('EulaComponent', () => {
  let component: EulaComponent;
  let fixture: ComponentFixture<EulaComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  const authState: AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };

  const cookieStub = {
    get() { return null },
    set() { return null }
  };

  const authStub: AuthFacade = <any>{
    logout() { }
  }

  const routerStub: Router = <any>{
    navigate: () => { }
  }

  const licenseFacadeStub = {
    featureTerms$: EMPTY
  };

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(authState); }, dispatch() { } };
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule, PdfViewerModule],
      declarations: [EulaComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: AuthFacade, useFactory: () => authStub },
        { provide: Router, useValue: routerStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub}
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EulaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display eula text when isTosViewAvailable$ (TruEst_Terms flag) is false', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureTerms$ = of(false);

    fixture = TestBed.createComponent(EulaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const eulaTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(eulaTextCard).toBeTruthy();

    const tosPdfCard = fixture.debugElement.query(By.css('#pdf-viewer'));
    expect(tosPdfCard).toBeFalsy();
  });

  it('should display ToS Pdf when isTosViewAvailable$ (TruEst_Terms flag) is true', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureTerms$ = of(true);

    fixture = TestBed.createComponent(EulaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const eulaTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(eulaTextCard).toBeFalsy();

    const tosPdfCard = fixture.debugElement.query(By.css('#pdf-viewer'));
    expect(tosPdfCard).toBeTruthy();
  });

  it('should accept on accept', () => {
    component.eulaAccepted = null;
    component.accept();
    expect(component).toBeTruthy();
  });

  it('should log out on decline', () => {
    const auth = TestBed.get(AuthFacade);
    const spy = spyOn(auth, 'logout');

    component.decline();
    expect(spy).toHaveBeenCalled();
  });
});

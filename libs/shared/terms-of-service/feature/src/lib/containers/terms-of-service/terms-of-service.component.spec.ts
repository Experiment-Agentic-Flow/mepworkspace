import { EMPTY } from 'rxjs';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TermsOfServiceComponent } from './terms-of-service.component';
import { Store } from '@ngrx/store';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { CookieService } from 'ngx-cookie-service';
import { DxPopupModule } from 'devextreme-angular';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { Input, Component } from '@angular/core';
import { By } from '@angular/platform-browser';

@Component({ selector: 'mep-terms-view', template: '' })
class TermsViewComponent {
  @Input() pdfUrl;
};

describe('TermsOfServiceComponent', () => {
  let component: TermsOfServiceComponent;
  let fixture: ComponentFixture<TermsOfServiceComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  const authState: AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };

  const cookieStub = {
    get() {
      return null;
    },
    set() {
      return null;
    }
  };

  const authStub: AuthFacade = <any>{
    logout() {}
  };

  const routerStub: Router = <any>{
    navigate: () => {}
  };

  const licenseFacadeStub: LicenseFacade = <any>{
    isTosViewAvailable$: EMPTY
  };

  beforeEach(async(() => {
    storeStub = <any>{
      select() {
        return of(authState);
      },
      dispatch() {}
    };
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [TermsOfServiceComponent, TermsViewComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: AuthFacade, useFactory: () => authStub },
        { provide: Router, useValue: routerStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept on accept', () => {
    component.termsOfServiceAccepted = null;
    component.accept();
    expect(component).toBeTruthy();
  });

  it('should log out on decline', () => {
    const auth = TestBed.get(AuthFacade);
    const spy = spyOn(auth, 'logout');

    component.decline();
    expect(spy).toHaveBeenCalled();
  });

  it('should display eula text when isTosViewAvailable$ (TruEst_Terms flag) is false', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureTerms$ = of(false);

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const termsTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(termsTextCard).toBeTruthy();
  });

  it('should display ToS Pdf when isTosViewAvailable$ (TruEst_Terms flag) is true', () => {
    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.featureTerms$ = of(true);

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const termsTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(termsTextCard).toBeFalsy();
  });
});

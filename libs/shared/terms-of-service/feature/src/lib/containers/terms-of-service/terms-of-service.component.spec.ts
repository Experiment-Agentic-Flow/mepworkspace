import { EMPTY } from 'rxjs';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TermsOfServiceComponent } from './terms-of-service.component';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CookieService } from 'ngx-cookie-service';
import { DxPopupModule } from 'devextreme-angular';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { Input, Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AcceptedTerms, TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';

@Component({ selector: 'mep-terms-view', template: '' })
class TermsViewComponent {
  @Input() pdfUrl;
}

describe('TermsOfServiceComponent', () => {
  let component: TermsOfServiceComponent;
  let fixture: ComponentFixture<TermsOfServiceComponent>;

  const cookieStub = {
    get() {
      return null;
    },
    set() {
      return null;
    }
  };

  const routerStub: Router = <any>{
    navigate: () => {}
  };

  const termsOfServiceFacadeStub: TermsOfServiceFacade = <any>{
    getTermsOfService() {},
    featureTerms$: EMPTY,
    logout() {},
    acceptTermsOfService() {},
    termsOfService$: EMPTY,
    isTermsAccepted$: EMPTY
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [TermsOfServiceComponent, TermsViewComponent],
      providers: [
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Router, useValue: routerStub },
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacadeStub }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should accept on accept', () => {
    const termsoOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsoOfServiceFacade.featureTerms$ = of(false);

    const cookieService = TestBed.inject(CookieService);
    const spyOnSet = spyOn(cookieService, 'set');

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.accept();
    expect(spyOnSet).toHaveBeenCalledWith('MEPEula', 'yes', 1000);
  });

  it('should navigate to /estimates on accept when featureTerms$ is false', () => {
    const termsoOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsoOfServiceFacade.featureTerms$ = of(false);

    const router = TestBed.inject(Router);
    const spyOnNavigate = spyOn(router, 'navigate');

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.accept();
    expect(spyOnNavigate).toHaveBeenCalledWith(['estimates']);
  });

  it('should log out on decline', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    const spy = spyOn(termsOfServiceFacade, 'logout');

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.decline();
    expect(spy).toHaveBeenCalled();
  });

  it('should display eula text when TruEst_Terms flag is false', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.featureTerms$ = of(false);

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const termsTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(termsTextCard).toBeTruthy();
  });

  it('should display Terms of Service Pdf when TruEst_Terms flag is true', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsOfServiceFacade.featureTerms$ = of(true);

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const termsTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(termsTextCard).toBeFalsy();
  });

  it('should call acceptTermsOfService from facade with accepted terms information', () => {
    const termsoOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    // the date needs to be mocked, otherwise the test fails due to the gap of milliseconds between the date set
    // in accept() method in terms-of-service component and the date set in the expectation of this test.
    const dateAccepted = new Date(1999,1,1);
    jasmine.clock().mockDate(dateAccepted);
    termsoOfServiceFacade.featureTerms$ = of(true);
    termsoOfServiceFacade.termsOfService$ = of(<any>{
      id: 'termsId',
      language: 'en-GB',
      majorVersion: 2,
      productSku: 'sku'
    });
    const spyOnAcceptTerms = spyOn(termsoOfServiceFacade, 'acceptTermsOfService');

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.accept();

    expect(spyOnAcceptTerms).toHaveBeenCalledWith(<AcceptedTerms>{
      dateAccepted: dateAccepted,
      termsId: 'termsId',
      language: 'en-GB',
      majorVersion: 2,
      productSku: 'sku'
    });
  });

  it('should navigate to estimates page when terms are accepted', () => {
    const router: Router = TestBed.inject(Router);
    const spyOnNavigate = spyOn(router, 'navigate');

    const termsoOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    termsoOfServiceFacade.isTermsAccepted$ = of(true);

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spyOnNavigate).toHaveBeenCalledWith(['estimates']);
  });
});

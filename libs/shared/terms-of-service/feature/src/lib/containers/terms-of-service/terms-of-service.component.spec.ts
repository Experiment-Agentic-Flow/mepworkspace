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
import { TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';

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
    logout() {}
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

  it('should navigate to /estimates on accept', () => {
    component.termsOfServiceAccepted = null;
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.accept();
    expect(router.navigate).toHaveBeenCalledWith(["/estimates"]);
  });

  it('should log out on decline', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    const spy = spyOn(termsOfServiceFacade, 'logout');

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
});

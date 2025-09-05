import { EMPTY } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TermsOfServiceComponent } from './terms-of-service.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { of } from 'rxjs';
import { Input, Component, Directive } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AcceptedTerms, TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { MockComponent } from 'ng-mocks';
import { PdfViewerConfig } from '@hcworkspace/shared/platform/terms-of-service/ui';

@Component({
  selector: 'mep-terms-view', template: '',
  standalone: false
})
class TermsViewComponent {
  @Input() pdfUrl;
  @Input() pdfConfig: PdfViewerConfig;
}

@Directive({
  selector: '[mepSpinner]',
  standalone: false
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('TermsOfServiceComponent', () => {
  let component: TermsOfServiceComponent;
  let fixture: ComponentFixture<TermsOfServiceComponent>;

  const termsOfServiceFacadeStub: TermsOfServiceFacade = <any>{
    getTermsOfService() {},
    logout() {},
    acceptTermsOfService() {},
    termsOfService$: EMPTY,
    isTermsAccepted$: EMPTY,
    sku$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule, TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        DevextremeTestDoublesModule
      ],
      declarations: [TermsOfServiceComponent, MepSpinnerDirectiveStub, MockComponent(TermsViewComponent)],
      providers: [
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should log out on decline', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    const spy = jest.spyOn(termsOfServiceFacade, 'logout');

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.decline();
    expect(spy).toHaveBeenCalled();
  });

  it('should display Terms of Service Pdf', () => {
    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const termsTextCard = fixture.debugElement.query(By.css('.card-body'));
    expect(termsTextCard).toBeFalsy();
  });

  it('should call acceptTermsOfService from facade with accepted terms information', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    // the date needs to be mocked, otherwise the test fails due to the gap of milliseconds between the date set
    // in accept() method in terms-of-service component and the date set in the expectation of this test.
    const dateAccepted = new Date(1999,1,1);
    jest.useFakeTimers().setSystemTime(dateAccepted.getTime());
    const sku = 'sku';
    termsOfServiceFacade.termsOfService$ = of(<any>{
      id: 'termsId',
      language: 'en-GB',
      majorVersion: 2,
      productSku: sku
    });
    termsOfServiceFacade.sku$ = of(sku);
    const spyOnAcceptTerms = jest.spyOn(termsOfServiceFacade, 'acceptTermsOfService');

    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.accept();

    expect(spyOnAcceptTerms).toHaveBeenCalledWith(<AcceptedTerms>{
      dateAccepted: dateAccepted,
      termsId: 'termsId',
      language: 'en-GB',
      majorVersion: 2,
      productSku: sku
    });
  });
});

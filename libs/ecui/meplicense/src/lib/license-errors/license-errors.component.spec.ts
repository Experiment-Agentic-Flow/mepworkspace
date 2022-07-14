import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LicenseErrorsComponent } from './license-errors.component';
import { LicenseApi } from '../publicapi/LicenseApi';
import { of } from 'rxjs';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('LicenseErrorsComponent', () => {
  let component: LicenseErrorsComponent;
  let fixture: ComponentFixture<LicenseErrorsComponent>;

  beforeEach(async(() => {
    const appApi: LicenseApi = <any>{
      get customerError$() {
        return of(undefined);
      }
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [LicenseErrorsComponent],
      providers: [{ provide: LicenseApi, useFactory: () => appApi }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LicenseErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit calls - customer error', () => {
    let teklaLicenseApi = TestBed.get(LicenseApi);
    let customerError = spyOnProperty(teklaLicenseApi, 'customerError$', 'get');
    customerError.and.returnValue(of(502) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.badGateway');

    customerError.and.returnValue(of(504) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.gatewayTimeout');

    customerError.and.returnValue(of(500) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.internalServerError');

    customerError.and.returnValue(of(406) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.notAcceptable');

    customerError.and.returnValue(of(503) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.serviceUnavailable');

    customerError.and.returnValue(of(401) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.Unauthorized');

    customerError.and.returnValue(of(700) as any);
    component.ngOnInit();
    expect(component.getCustomerError).toBe('en.licenseError.default');
  });
});

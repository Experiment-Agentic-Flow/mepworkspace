import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { RequestLicenseFormComponent } from './request-license-form.component';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RequestLicenseService } from '../../services/request-license.service';
import { Vendorweb3dRequestLicenseFacade } from '@hcworkspace/vendorweb3d/request-license/data-access';

describe('RequestLicenseFormComponent', () => {
  interface RequestLicenseServiceMock {
    requestLicense: jest.Mock<Observable<boolean>>;
  }

  interface AuthFacadeMock {
    sessionToken$: Observable<{
      email: string;
      name: string;
    }>;
  }

  let component: RequestLicenseFormComponent;
  let fixture: ComponentFixture<RequestLicenseFormComponent>;
  let authFacadeMock: AuthFacadeMock;
  let requestLicenseServiceMock: RequestLicenseServiceMock;

  beforeEach(async () => {
    const requestLicenseFacadeStub = {
      setRequestedLicense: jest.fn(),
    };

    authFacadeMock = {
      sessionToken$: of({ email: 'test@example.com', name: 'John Doe' }),
    };

    requestLicenseServiceMock = {
      requestLicense: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [RequestLicenseFormComponent],
      imports: [ReactiveFormsModule],
      providers: [
        FormBuilder,
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
        { provide: RequestLicenseService, useValue: requestLicenseServiceMock },
        { provide: Vendorweb3dRequestLicenseFacade, useValue: requestLicenseFacadeStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestLicenseFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with default values', () => {
    expect(component.requestLicenseForm).toBeDefined();
    expect(component.firstName.value).toBe('John');
    expect(component.lastName.value).toBe('Doe');
    expect(component.email.value).toBe('test@example.com');
    expect(component.companyName.value).toBe('');
    expect(component.companyAddress.value).toBe('');
    expect(component.phoneNumber.value).toBe('');
    expect(component.numberOfVdcLicenses.value).toBe(0);
  });

  it('should patch form values from authFacade on init', () => {
    component.ngOnInit();
    expect(component.firstName.value).toBe('John');
    expect(component.lastName.value).toBe('Doe');
    expect(component.email.value).toBe('test@example.com');
  });

  it('should emit formSubmitted event on valid form submit', () => {
    jest.spyOn(component.formSubmitted, 'emit');
    component.requestLicenseForm.patchValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      companyName: 'Company',
      companyAddress: 'Address',
      phoneNumber: '1212221212',
      numberOfVdcLicenses: 1,
    });
    component.onSubmit();
    expect(component.formSubmitAction).toBe(true);
    expect(component.formSubmitted.emit).toHaveBeenCalledWith(true);
  });

  it('should emit formSubmitted event on invalid form submit because of certificates is empty', () => {
    jest.spyOn(component.formSubmitted, 'emit');
    component.requestLicenseForm.patchValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      companyName: 'Company',
      companyAddress: 'Address',
      phoneNumber: '1212221212',
      numberOfVdcLicenses: 0,
    });
    component.onSubmit();
    expect(component.formSubmitAction).toBe(true);
    expect(component.formSubmitted.emit).not.toHaveBeenCalled();
  });

  it('should not emit formSubmitted event on invalid form submit', () => {
    jest.spyOn(component.formSubmitted, 'emit');
    component.requestLicenseForm.patchValue({
      firstName: '',
      lastName: '',
      email: '',
      companyName: '',
      companyAddress: '',
      phoneNumber: '',
      procurementLicense: 0,
      vdcLicense: 0,
    });
    component.onSubmit();
    expect(component.formSubmitAction).toBe(true);
    expect(component.formSubmitted.emit).not.toHaveBeenCalled();
  });

  it('should decrement license value on minusLicense call', () => {
    component.requestLicenseForm.patchValue({ numberOfVdcLicenses: 2 });
    component.minusLicense('numberOfVdcLicenses');
    expect(component.numberOfVdcLicenses.value).toBe(1);
  });

  it('should not decrement license value below 0 on minusLicense call', () => {
    component.requestLicenseForm.patchValue({ numberOfVdcLicenses: 0 });
    component.minusLicense('numberOfVdcLicenses');
    expect(component.numberOfVdcLicenses.value).toBe(0);
  });

  it('should increment license value on plusLicense call', () => {
    component.requestLicenseForm.patchValue({ numberOfVdcLicenses: 1 });
    component.plusLicense('numberOfVdcLicenses');
    expect(component.numberOfVdcLicenses.value).toBe(2);
  });
});

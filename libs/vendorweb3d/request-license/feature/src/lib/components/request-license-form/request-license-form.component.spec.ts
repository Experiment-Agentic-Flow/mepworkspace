import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { RequestLicenseFormComponent } from './request-license-form.component';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SharedMepEmailService } from '@hcworkspace/shared-platform-mep-email-data-access';

describe('RequestLicenseFormComponent', () => {
  let component: RequestLicenseFormComponent;
  let fixture: ComponentFixture<RequestLicenseFormComponent>;
  let authFacadeMock: any;
  let emailServiceMock: any;

  beforeEach(async () => {
    authFacadeMock = {
      sessionToken$: of({ email: 'test@example.com', name: 'John Doe' }),
    };

    emailServiceMock = {
      sendEmail: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [RequestLicenseFormComponent],
      imports: [ReactiveFormsModule],
      providers: [
        FormBuilder,
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
        { provide: SharedMepEmailService, useValue: emailServiceMock },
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
    expect(component.procurementLicense.value).toBe(0);
    expect(component.vdcLicense.value).toBe(0);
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
      procurementLicense: 1,
      vdcLicense: 1,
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
      procurementLicense: 0,
      vdcLicense: 0,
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
    component.requestLicenseForm.patchValue({ procurementLicense: 2 });
    component.minusLicense('procurementLicense');
    expect(component.procurementLicense.value).toBe(1);
  });

  it('should increment license value on plusLicense call', () => {
    component.requestLicenseForm.patchValue({ procurementLicense: 1 });
    component.plusLicense('procurementLicense');
    expect(component.procurementLicense.value).toBe(2);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactUsFormComponent } from './contact-us-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ContactUsService } from '../../../services/contact-us/contact-us.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CONTACT_US_MOCK } from '@hcworkspace/vendorweb3d/support/model';
import { HttpResponse } from '@angular/common/http';

const mockHttpResponse = new HttpResponse<{ status: number }>({
  body: { status: 202 },
  status: 202,
  statusText: 'OK',
  headers: null,
  url: null,
});

const mockHttpErrorResponse = new HttpResponse<{ status: number }>({
  body: { status: 400 },
  status: 400,
  statusText: 'OK',
  headers: null,
  url: null,
});

describe('ContactUsFormComponent', () => {
  let component: ContactUsFormComponent;
  let fixture: ComponentFixture<ContactUsFormComponent>;
  let contactUsService: jest.Mocked<ContactUsService>;

  const contactUsServiceStub = MockService(ContactUsService, {
    sendContactUs: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactUsFormComponent],
      providers: [{ provide: ContactUsService, useValue: contactUsServiceStub }],
      imports: [ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactUsFormComponent);
    component = fixture.componentInstance;
    contactUsService = TestBed.inject(ContactUsService) as jest.Mocked<ContactUsService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form', () => {
    expect(component.contactUsForm).toBeDefined();
    expect(component.fullName).toBeDefined();
    expect(component.email).toBeDefined();
    expect(component.companyName).toBeDefined();
    expect(component.jobTitle).toBeDefined();
    expect(component.message).toBeDefined();
    expect(component.challenge).toBeDefined();
  });

  it('should submit the form and handle response', () => {
    contactUsService.sendContactUs.mockReturnValue(of(mockHttpResponse));
    component.contactUsForm.setValue({
      ...CONTACT_US_MOCK,
    });
    component.onSubmit();
    expect(contactUsService.sendContactUs).toHaveBeenCalledWith({ ...CONTACT_US_MOCK });
  });

  it('should not submit the form if invalid', () => {
    component.contactUsForm.setValue({
      fullName: '',
      email: 'invalid-email',
      companyName: '',
      message: '',
      jobTitle: '',
      challenge: '',
    });
    contactUsService.sendContactUs.mockReturnValue(of(mockHttpErrorResponse));
    component.onSubmit();
  });

  it('should set challenge value when onAltchaComplete is called with verified state', () => {
    const event = new CustomEvent('altchaComplete', {
      detail: { state: 'verified', payload: 'test-payload' },
      bubbles: true,
      cancelable: true,
    });
    component.onAltchaComplete(event);
    expect(component.challenge.value).toBe('test-payload');
  });

  it('should not set challenge value when onAltchaComplete is called with non-verified state', () => {
    const event = new CustomEvent('altchaComplete', {
      detail: { state: 'not-verified', payload: 'test-payload' },
      bubbles: true,
      cancelable: true,
    });
    component.onAltchaComplete(event);
    expect(component.challenge.value).toBeNull();
  });
});

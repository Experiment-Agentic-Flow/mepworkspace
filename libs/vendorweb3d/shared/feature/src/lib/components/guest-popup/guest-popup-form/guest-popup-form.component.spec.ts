import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GuestPopupFormComponent } from './guest-popup-form.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { GuestTermsService } from '../../../services/guest-terms/guest-terms.service';
import { PopupControlService } from '../../../services/popup/popup-control.service';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { GUEST_TERMS_MOCK, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { HttpResponse } from '@angular/common/http';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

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
describe('GuestPopupFormComponent', () => {
  let component: GuestPopupFormComponent;
  let fixture: ComponentFixture<GuestPopupFormComponent>;
  let guestTermsService: jest.Mocked<GuestTermsService>;
  let popupControlService: jest.Mocked<PopupControlService>;
  let guestTermsFacade: jest.Mocked<Vendorweb3dGuestTermsFacade>;

  beforeEach(async () => {
    const guestTermsServiceStub = MockService(GuestTermsService, {
      setGuestTerms: jest.fn(),
      setTermsComplete: jest.fn(),
    });

    const popupControlServiceStub = MockService(PopupControlService, {
      switchPopup: jest.fn(),
    });

    const guestTermsFacadeStub = MockService(Vendorweb3dGuestTermsFacade, {
      acceptedGuestTerms$: of(false),
      setGuestTerms: jest.fn(),
    });

    const baseUri = 'https://cloud.dev.api.trimblecloud.com';

    await TestBed.configureTestingModule({
      declarations: [GuestPopupFormComponent],
      imports: [ReactiveFormsModule],
      providers: [
        FormBuilder,
        { provide: GuestTermsService, useValue: guestTermsServiceStub },
        { provide: PopupControlService, useValue: popupControlServiceStub },
        { provide: Vendorweb3dGuestTermsFacade, useValue: guestTermsFacadeStub },
        { provide: CONTENT_BASE_URI, useValue: baseUri },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GuestPopupFormComponent);
    component = fixture.componentInstance;
    guestTermsService = TestBed.inject(GuestTermsService) as jest.Mocked<GuestTermsService>;
    popupControlService = TestBed.inject(PopupControlService) as jest.Mocked<PopupControlService>;
    guestTermsFacade = TestBed.inject(Vendorweb3dGuestTermsFacade) as jest.Mocked<Vendorweb3dGuestTermsFacade>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form', () => {
    expect(component.guestForm).toBeDefined();
    expect(component.fullName).toBeDefined();
    expect(component.email).toBeDefined();
    expect(component.companyName).toBeDefined();
    expect(component.termsAgreement).toBeDefined();
    expect(component.challenge).toBeDefined();
  });

  it('should submit the form and handle response', () => {
    guestTermsService.setGuestTerms.mockReturnValue(of(mockHttpResponse));
    component.guestForm.setValue({
      ...GUEST_TERMS_MOCK,
      termsAgreement: true,
    });
    component.onSubmit();
    expect(guestTermsService.setGuestTerms).toHaveBeenCalledWith({ ...GUEST_TERMS_MOCK });
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Guest);
    expect(guestTermsFacade.setGuestTerms).toHaveBeenCalledWith(true);
    expect(guestTermsService.setTermsComplete).toHaveBeenCalledWith(true);
  });

  it('should not submit the form if invalid', () => {
    component.guestForm.setValue({
      fullName: '',
      email: 'invalid-email',
      companyName: '',
      termsAgreement: false,
      challenge: '',
    });
    guestTermsService.setGuestTerms.mockReturnValue(of(mockHttpErrorResponse));
    component.onSubmit();
    expect(popupControlService.switchPopup).not.toHaveBeenCalled();
    expect(guestTermsFacade.setGuestTerms).not.toHaveBeenCalled();
    expect(guestTermsService.setTermsComplete).not.toHaveBeenCalled();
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
      detail: { state: 'unverified', payload: 'test-payload' },
      bubbles: true,
      cancelable: true,
    });
    component.onAltchaComplete(event);
    expect(component.challenge.value).toBeNull();
  });
});

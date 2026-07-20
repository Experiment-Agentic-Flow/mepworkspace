import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLicenseComponent } from './request-license.component';
import { PAGE_MODE_FORM, PAGE_MODE_SUCCESS } from '@hcworkspace/vendorweb3d/request-license/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { Vendorweb3dRequestLicenseFacade } from '@hcworkspace/vendorweb3d/request-license/data-access';
import { of } from 'rxjs';

describe('RequestLicenseComponent', () => {
  let component: RequestLicenseComponent;
  let fixture: ComponentFixture<RequestLicenseComponent>;
  let mockRouter: jest.Mocked<Router>;
  let requestLicenseFacade: Vendorweb3dRequestLicenseFacade;

  beforeEach(async () => {
    const requestLicenseFacadeStub = {
      requestedLicense$: of(false),
    };

    mockRouter = {
      navigateByUrl: jest.fn(),
    } as unknown as jest.Mocked<Router>;

    await TestBed.configureTestingModule({
      declarations: [RequestLicenseComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: Vendorweb3dRequestLicenseFacade, useValue: requestLicenseFacadeStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestLicenseComponent);
    component = fixture.componentInstance;
    requestLicenseFacade = TestBed.inject(Vendorweb3dRequestLicenseFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have initial pageMode as PAGE_MODE_FORM', () => {
    expect(component.pageMode).toBe(PAGE_MODE_FORM);
  });

  it('should change pageMode to PAGE_MODE_SUCCESS on form submit', () => {
    component.onFormSubmit();
    expect(component.pageMode).toBe(PAGE_MODE_SUCCESS);
  });

  it('should navigate to "/" if requestedLicense is true', () => {
    requestLicenseFacade.requestedLicense$ = of(true);
    component.checkRequestedLicense();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/');
  });
});

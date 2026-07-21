import { HttpClient } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LogoutReasons } from '../../../../src/app/home/models/logout-reasons';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { PublicService } from '../../../../src/app/services/public.service';
import { ToastService } from '../../../../src/app/services/toast.service';
import { MockPublicService } from '../../../../src/testing/mocks/mock-public.service';
import { MockToastService } from '../../../../src/testing/mocks/mock-toast-service';
import { UnauthenticatedHeaderComponent } from './unauthenticated-header.component';

const mockIdentityService = {
  navigateToTIDLogin: () => {},
};

const mockPublicService = new MockPublicService();

describe('UnauthenticatedHeaderComponent', () => {
  let httpMock: HttpTestingController;
  let fixture;
  let component;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UnauthenticatedHeaderComponent],
      providers: [
        { provide: HttpClient, useValue: httpMock },
        { provide: IdentityService, useValue: mockIdentityService },
        { provide: PublicService, useValue: mockPublicService },
        { provide: ToastService, useClass: MockToastService },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(UnauthenticatedHeaderComponent, {})
      .compileComponents();
    fixture = TestBed.createComponent(UnauthenticatedHeaderComponent);
    component = fixture.debugElement.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should run #login()', async () => {
    const navigateToTIDLoginSpy = jest.spyOn(component.identityService, 'navigateToTIDLogin');
    component.login();
    expect(navigateToTIDLoginSpy).toHaveBeenCalledWith(location.pathname);
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = jest.spyOn(mockPublicService, 'setShowManufacturerFeature');
    component.showVideoComponent();
    expect(manfSpy).toHaveBeenCalledWith(false);
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = jest.spyOn(mockPublicService, 'setShowManufacturerFeature');
    component.showManufacturerFeature();
    expect(manfSpy).toHaveBeenCalledWith(true);
  });

  it('should remove logoutReason from session storage when login runs', async () => {
    sessionStorage.setItem(LogoutReasons.logoutReason, LogoutReasons.userNotFound);
    component.login();
    expect(sessionStorage.getItem(LogoutReasons.logoutReason)).toBe(null);
  });
});

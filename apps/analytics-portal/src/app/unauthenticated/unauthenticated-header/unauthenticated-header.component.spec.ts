import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { async, TestBed } from '@angular/core/testing';
import { UnauthenticatedHeaderComponent } from './unauthenticated-header.component';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { MockPublicService } from '../../../../src/testing/mocks/mock-public.service';
import { PublicService } from '../../../../src/app/services/public.service';
import { LogoutReasons } from '../../../../src/app/home/models/logout-reasons';
import { ToastService } from '../../../../src/app/services/toast.service';
import { MockToastService } from '../../../../src/testing/mocks/mock-toast-service';

const mockIdentityService = {
  navigateToTIDLogin: () => {}
};

const mockPublicService = new MockPublicService();

describe('UnauthenticatedHeaderComponent', () => {
  let httpMock: HttpTestingController;
  let fixture;
  let component;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UnauthenticatedHeaderComponent ],
      providers: [
        { provide: HttpClient, useValue: httpMock },
        { provide: IdentityService, useValue: mockIdentityService},
        { provide: PublicService, useValue: mockPublicService},
        { provide: ToastService, useClass: MockToastService}
      ]
    })
    .overrideComponent(UnauthenticatedHeaderComponent, {})
    .compileComponents();
    fixture = TestBed.createComponent(UnauthenticatedHeaderComponent);
    component = fixture.debugElement.componentInstance;
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should run #login()', async () => {
    const navigateToTIDLoginSpy = spyOn(component.identityService, 'navigateToTIDLogin');
    component.login();
    expect(navigateToTIDLoginSpy).toHaveBeenCalledWith(location.pathname);
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    component.showVideoComponent();
    expect(manfSpy).toHaveBeenCalledWith(false);
    expect(contSpy).toHaveBeenCalledWith(false);
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    component.showManufacturerFeature();
    expect(manfSpy).toHaveBeenCalledWith(true);
    expect(contSpy).toHaveBeenCalledWith(false);
  });

  it('should set the proper values in the state service when the dist feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    component.showContractorFeature();
    expect(manfSpy).toHaveBeenCalledWith(false);
    expect(contSpy).toHaveBeenCalledWith(true);
  });

  it('should remove logoutReason from session storage when login runs', async () => {
    sessionStorage.setItem(LogoutReasons.logoutReason, LogoutReasons.userNotFound);
    component.login();
    expect(sessionStorage.getItem(LogoutReasons.logoutReason)).toBe(null);
  });

  it('should open an error toast a logaout reason is present in session storage ', async () => {
    const toastSpy = spyOn(component.toastService, 'error');
    sessionStorage.setItem(LogoutReasons.logoutReason, LogoutReasons.userNotFound);
    component.ngOnInit();

    expect(toastSpy).toHaveBeenCalled();
  });
});

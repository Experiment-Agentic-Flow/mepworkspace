import { HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { async, TestBed } from '@angular/core/testing';
import { UnauthenticatedHeaderComponent } from './unauthenticated-header.component';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { Router } from '@angular/router';
import { MockPublicService } from '../../../../src/testing/mocks/mock-public.service';
import { PublicService } from '../../../../src/app/services/public.service';

const mockIdentityService = {
  navigateToTIDLogin: () => {},
};

const mockRouter = {
  url: 'testUrl',
};

const mockPublicService = new MockPublicService();

describe('UnauthenticatedHeaderComponent', () => {
  let httpMock: HttpTestingController;
  let fixture;
  let component;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [UnauthenticatedHeaderComponent],
      providers: [
        { provide: HttpClient, useValue: httpMock },
        { provide: IdentityService, useValue: mockIdentityService },
        { provide: Router, useValue: mockRouter },
        { provide: PublicService, useValue: mockPublicService },
      ],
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
    expect(navigateToTIDLoginSpy).toHaveBeenCalledWith('testUrl');
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    const distSpy = spyOn(mockPublicService, 'setShowDistributorFeature');
    component.showVideoComponent();
    expect(manfSpy).toHaveBeenCalledWith(false);
    expect(contSpy).toHaveBeenCalledWith(false);
    expect(distSpy).toHaveBeenCalledWith(false);
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    const distSpy = spyOn(mockPublicService, 'setShowDistributorFeature');
    component.showManufacturerFeature();
    expect(manfSpy).toHaveBeenCalledWith(true);
    expect(contSpy).toHaveBeenCalledWith(false);
    expect(distSpy).toHaveBeenCalledWith(false);
  });

  it('should set the proper values in the state service when the dist feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    const distSpy = spyOn(mockPublicService, 'setShowDistributorFeature');
    component.showDistributorFeature();
    expect(manfSpy).toHaveBeenCalledWith(false);
    expect(contSpy).toHaveBeenCalledWith(false);
    expect(distSpy).toHaveBeenCalledWith(true);
  });

  it('should set the proper values in the state service when the dist feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    const distSpy = spyOn(mockPublicService, 'setShowDistributorFeature');
    component.showContractorFeature();
    expect(manfSpy).toHaveBeenCalledWith(false);
    expect(contSpy).toHaveBeenCalledWith(true);
    expect(distSpy).toHaveBeenCalledWith(false);
  });
});

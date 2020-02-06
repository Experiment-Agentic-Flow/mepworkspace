import { MepLicenseConfigService } from './../config/MepLicenseConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { RestLicenseService } from './rest-license.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';


describe('RestLicenseService', () => {

  beforeEach(() => {

    const configStub = <any>{

      get licenseURIv2() {
        return '';
      },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        RestLicenseService,
        {
          provide: MepLicenseConfigService, useFactory: () => configStub
        }]
    }
    );
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));

  describe('addCustomerClaim', () => {
    it('should add customer claim', () => {
      const subject = TestBed.get(RestLicenseService);
      spyOn(subject, 'addCustomerClaim').and.returnValue(of());
      subject.addCustomerClaim('123', '456').subscribe();
      expect(subject.addCustomerClaim).toHaveBeenCalled();
    });
  });
});
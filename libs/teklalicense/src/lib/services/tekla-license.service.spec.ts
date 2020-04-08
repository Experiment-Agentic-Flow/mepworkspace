import { TeklaLicenseConfigService } from './../config/TeklaLicenseConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { TeklaLicenseService } from './tekla-license.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { TeklaLicenseConfig } from '../config/TeklaLicenseConfig';

describe('TeklaLicenseService', () => {

  const configStub: TeklaLicenseConfig = <any>{
    get licenseURIv2() {
      return '';
    },
    get productSKUs() {
      return [{ sku: 'Twine', product: 'Twine' }, { sku: 'Twine', product: 'Twine' }];
    },
    get trialproductSKUs() {
      return [{ sku: 'Twine', product: 'Twine' }, { sku: 'Twine', product: 'Twine' }];
    }
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        TeklaLicenseService,
        {
          provide: TeklaLicenseConfigService, useFactory: () => configStub
        }]
    }
    );
  });

  it('should be created', inject([TeklaLicenseService], (service: TeklaLicenseService) => {
    expect(service).toBeTruthy();
  }));
});

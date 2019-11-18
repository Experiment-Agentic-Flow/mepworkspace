import { MepLicenseConfigService } from './../config/MepLicenseConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { RestLicenseService } from './rest-license.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';


describe('RestLicenseService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        RestLicenseService,
        { provide: MepLicenseConfigService, useValue: { }}]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));
});

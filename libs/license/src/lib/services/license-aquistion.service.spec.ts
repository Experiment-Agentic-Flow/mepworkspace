import { TestBed, inject } from '@angular/core/testing';
import { LicenseAcquisitionService } from './license-aquistion.service';
import { CustomerFacade, RestLicenseService, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { EntitlementFacade } from '@hcworkspace/license';
import { ToastService } from '@hcworkspace/utils-common';

class MockLicenseStub {
  hcSKU = jasmine.createSpy('honeycombsku');
}

describe('LicenseAquistionService', () => {
  const licenseFacadeMock: LicenseFacade = <any>{
    get loaded$() { return of() },
    get allLicense$() { return of() }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LicenseAcquisitionService,
        {provide: CustomerFacade, useFactory: () => ({
          loadAll() {},
          loaded$: of(),
          customerCount$: of(),
          selectedCustomer$: of()
        })},
        {provide: EntitlementFacade, useFactory: () => ({
          loaded$: of(),
          allEntitlement$: of(),
          selectedEntitlement$: of()
        })},
        {provide: ToastService, useFactory: () => ({})},        
        {provide: RestLicenseService, useClass: MockLicenseStub},      
        {provide: LicenseFacade, useFactory: () => licenseFacadeMock},        
      ]
    });
  });

  it('should be created', inject([LicenseAcquisitionService], (service: LicenseAcquisitionService) => {
    expect(service).toBeTruthy();
  }));
});

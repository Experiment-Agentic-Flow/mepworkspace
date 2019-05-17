// import { TestBed, inject } from '@angular/core/testing';

// import { CustomerGuard } from './customer.guard';
// import { LicenseAcquisitionService } from './license-aquistion.service';
// import { CustomerFacade } from '@hcworkspace/persist';
// import { of } from 'rxjs';

// describe('CustomerGuard', () => {

//   const licenseAcquisitionMock: LicenseAcquisitionService = <any> {
//     acquireLicense() {}
//   }

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       providers: [CustomerGuard,
//         {provide: LicenseAcquisitionService, useFactory: () => licenseAcquisitionMock},
//         {provide: CustomerFacade, useFactory: () => ({
//           loadAll() {},
//           loaded$: of(),
//           customerCount$: of(),
//           selectedCustomer$: of()
//         })},

//       ]
//     });
//   });

//   it('should ...', inject([CustomerGuard], (guard: CustomerGuard) => {
//     expect(guard).toBeTruthy();
//   }));
// });

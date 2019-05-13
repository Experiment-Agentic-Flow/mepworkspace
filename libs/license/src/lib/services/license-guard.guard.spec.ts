// import { TestBed, async, inject } from '@angular/core/testing';

// import { LicenseGuard } from './license-guard.guard';
// import { Router } from '@angular/router';
// import { of } from 'rxjs';
// import { LicenseFacade } from '@hcworkspace/persist';

// class RouterStub {
//   navigate(params) {  }
// }

// describe('LicenseGuardGuard', () => {
//   beforeEach(() => {

//     const licenseFacade = <any> {
//       get loaded$() {
//         return of();
//       },

//       get licenseSelected$() {
//         return of();
//       }

//     };
//     TestBed.configureTestingModule({
//       providers: [LicenseGuard, {
//         provide: Router, useClass: RouterStub 
//       },
//       { provide: LicenseFacade, useFactory: () => licenseFacade }
//     ]
//     });
//   });

//   it('should ...', inject([LicenseGuard], (guard: LicenseGuard) => {
//     expect(guard).toBeTruthy();
//   }));
// });

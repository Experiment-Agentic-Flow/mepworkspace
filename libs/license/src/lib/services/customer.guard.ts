// import { Injectable } from '@angular/core';
// import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
// import { Observable } from 'rxjs';
// import { CustomerFacade } from '@hcworkspace/persist';
// import { LicenseAcquisitionService } from './license-aquistion.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class CustomerGuard implements CanActivate {

//   constructor(private customerService: CustomerFacade, private licenseAcquistionService: LicenseAcquisitionService) {}

//   canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
//     let result = false;
//     // if I haven't selected a customer show the customer selection page
//     this.customerService.customerSelected$.subscribe( selected => {
//       if (!selected) {
//         result = true;
//       }
//       else {
//         // customer selected event has to fire to acquire customer id claim
//         this.customerService.selectedCustomer$.subscribe(data => {
//           this.customerService.selectCustomer(data.id);
//           // customer selected acquire license
//           this.licenseAcquistionService.acquireLicense();
//         })
//       }
//     })
//     return result;
//   }
// }

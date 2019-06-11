// import { Injectable } from '@angular/core';
// import { UrlTree, CanActivate } from '@angular/router';
// import { Observable, of } from 'rxjs';
// import { CustomerFacade, RestLicenseService, LicenseFacade, Entitlement } from '@hcworkspace/persist';
// import { filter, switchMap, withLatestFrom, map } from 'rxjs/operators';
// import { EntitlementFacade } from '../+state/entitlement.facade';

// @Injectable({
//   providedIn: 'root'
// })

// export class MepLicenseGuard implements CanActivate {

//   private honeycombProductSKU = this.restLicenseService.honeycombsku;

//   constructor(private customerService: CustomerFacade,
//     private entitlementService: EntitlementFacade,
//     private licenseService: LicenseFacade,
//     private restLicenseService: RestLicenseService) { }


//   waitForLicense(): Observable<boolean> {
//     return this.licenseService.license$.pipe(
//       filter(Boolean),
//       switchMap((license) => {
//         this.licenseService.selectLicense(license.licenseId);
//         return of(true);
//       }
//       )
//     )
//   }

//   waitForLicenseSelection(target: Entitlement): Observable<boolean> {

//     return this.customerService.selectedCustomer$.pipe(
//       filter(Boolean),
//       switchMap((customer) => {
//         this.licenseService.loadSingle(customer.id, target.sku);
//         return this.waitForLicense();
//       })

//     )
//   }

//   waitForEntitlementSelection(): Observable<boolean> {
//     return this.entitlementService.loaded$.pipe(
//       withLatestFrom(this.entitlementService.allEntitlement$),
//       filter(Boolean, Boolean),
//       switchMap(([loaded, allEntitlements]) => {
//         const target = allEntitlements.find(x => x.sku === this.honeycombProductSKU);
//         if (target) {
//           this.entitlementService.selectEntitlement(target.id);
//           return this.waitForLicenseSelection(target);
//         }
//       })
//     )
//   }

//   entitlementsLoaded(): Observable<boolean> {
//     return this.entitlementService.loaded$.pipe(
//       filter(loaded => loaded),
//       switchMap(() => {
//         return this.waitForEntitlementSelection();
//       })
//     )
//   }

//   waitForEntitlementsToLoad(): Observable<boolean> {

//     return this.customerService.selectedCustomer$.pipe(
//       filter(Boolean),
//       switchMap(customer => {
//         this.entitlementService.loadAll(customer.id);
//         return this.entitlementsLoaded();
//       })
//     )
//   }

//   canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

//     this.customerService.selectedCustomer$.pipe(
//       filter(Boolean),
//       map(customer => {
//         this.entitlementService.loadAll(customer.id)
//       })
//     )
//     return this.waitForEntitlementsToLoad();
//   }
// }

// import { Injectable } from '@angular/core';
// import { CustomerFacade, LicenseFacade, RestLicenseService } from '@hcworkspace/persist';
// import { EntitlementFacade } from '../+state/entitlement.facade';
// import { withLatestFrom, takeWhile } from 'rxjs/operators';
// import { LogsFacade } from '@hcworkspace/logger';

// @Injectable({
//   providedIn: 'root'
// })

// export class LicenseAcquisitionService {

//   private honeycombProductSKU = this.restLicenseService.honeycombsku;
//   private alive: boolean;

//   constructor(private customerService: CustomerFacade,
//     private entitlementService: EntitlementFacade,
//     private logsFacade: LogsFacade,
//     private restLicenseService: RestLicenseService,
//     private licenseService: LicenseFacade) {
//   }

//   public acquireLicense() {
//     this.alive = true;

//     this.loadEntitlements();

//     this.onEntitlementsLoaded();
//     this.onEntitlementSelected();
//     this.onLicenseLoaded();
//     this.onLicenseSelected();
//   }


//   private loadEntitlements() {
//     this.customerService.selectedCustomer$.pipe( takeWhile(() => this.alive) )
//       .subscribe( customer => {
//         if (customer !== undefined) {
//           this.entitlementService.loadAll(customer.id);
//         }
//       })
//   }

//   private onEntitlementsLoaded() {
//     this.entitlementService.loaded$.pipe(takeWhile(() => this.alive),   withLatestFrom(this.entitlementService.allEntitlement$))
//       .subscribe(([isLoaded, allEntitlements]) => {
//         if (isLoaded && allEntitlements) {
//           const target = allEntitlements.find(x => x.sku === this.honeycombProductSKU);
//           if (target !== undefined) {
//             this.entitlementService.selectEntitlement(target.id);
//           }
//           else {
//             this.logsFacade.saveLog('Not licensed for Honeycomb', 'error');
//           }
//         } // else condition won't happen -- if entitlements is null treated as a load error
//       });
//   }

//   private onEntitlementSelected() {
//     this.entitlementService.selectedEntitlement$.pipe(takeWhile(() => this.alive),   withLatestFrom(this.customerService.selectedCustomer$))
//       .subscribe(([selected, customer]) => {
//         if (selected !== undefined) {
//           this.licenseService.loadSingle(customer.id, selected.sku);
//         }
//       });
//   }

//   private onLicenseLoaded() {
//     this.licenseService.loaded$.pipe(takeWhile(() => this.alive),  withLatestFrom(this.licenseService.allLicense$))
//       .subscribe(([isLoaded, license]) => {
//         if (isLoaded && license !== undefined) {
//           this.licenseService.selectLicense(license.licenseId);
//         }
//       });
//   }

//   private onLicenseSelected() {
//     this.licenseService.licenseSelected$.pipe(takeWhile(() => this.alive) ).subscribe( data => {
//       if (data) {
//         this.alive = false;
//       }
//     });
//   }
// }

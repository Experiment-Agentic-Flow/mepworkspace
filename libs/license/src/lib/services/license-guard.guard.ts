// import { Injectable } from '@angular/core';
// import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
// import { Observable } from 'rxjs';
// import { LicenseFacade } from '@hcworkspace/persist';
// import { switchMap } from 'rxjs/operators';

// @Injectable({
//   providedIn: 'root'
// })
// export class LicenseGuard implements CanActivate {

//   constructor(private router: Router, private licenseFacade: LicenseFacade) { }

//   waitForLicenseToLoad(): Observable<boolean> {
//     return this.licenseFacade.loaded$;
//   }

//   licenseValid(): Observable<boolean> {
//     return this.licenseFacade.licenseSelected$;
//   }

//   canActivate(
//     next: ActivatedRouteSnapshot,
//     state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {

//     return this.waitForLicenseToLoad().pipe(
//       switchMap(() => this.licenseValid())
//     )
//   }
// }

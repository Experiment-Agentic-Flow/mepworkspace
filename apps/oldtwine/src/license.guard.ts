import { Injectable } from "@angular/core";
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { Observable, of } from "rxjs";
import { map, catchError } from "rxjs/operators";

/**
 * A navigation guard that requires the user have an active account before
 * being able to access an area.
 */
@Injectable({ providedIn: "root" })
export class LicenseGuard implements CanActivate {
    
    private static _isLicensed = false;
    get isLicensed(): boolean {
        return LicenseGuard._isLicensed;
    }

    constructor(
        private readonly _httpClient: HttpClient) {

    }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
        // TODO: Make actual license API call.
        return of<boolean>(true);

        if (LicenseGuard._isLicensed)
            return of<boolean>(true);

        return this._httpClient
            .get<boolean>("api/common/users/me/licensed")
            .pipe(
                // TODO: Might consider using retry operator here to avoid nasty failures.
                map(data => {
                    if (data != undefined) {
                        // NOTE: Intellisense complains about not being able to convert Object to Account, but data should be Account.
                        // I think it is an issue in the resharper intellisense.
                        LicenseGuard._isLicensed = true;
                        return LicenseGuard._isLicensed;
                    }

                    return false;
                }));
    }
}

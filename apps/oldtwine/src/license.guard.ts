import { Injectable, Inject } from "@angular/core";
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { Observable, of } from "rxjs";
import { map, catchError } from "rxjs/operators";
import { LegacyTwineConfigService, LegacyTwineConfig } from "./legacyTwineConfig";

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
        private readonly _httpClient: HttpClient,
        @Inject(LegacyTwineConfigService) private readonly _legacyTwineConfig: LegacyTwineConfig) {

    }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
        
        if (LicenseGuard._isLicensed)
            return of<boolean>(true);

        // (ED - 032219) Hard coded URL for now.
        return this._httpClient
            .get<boolean>(`${this._legacyTwineConfig.legacyTwineURI}/api/common/users/me/licensed`)
            .pipe(
                // TODO: Might consider using retry operator here to avoid nasty failures.
                map(data => {
                        // NOTE: Intellisense complains about not being able to convert Object to Account, but data should be Account.
                        // I think it is an issue in the resharper intellisense.
                        LicenseGuard._isLicensed = true;
                        return LicenseGuard._isLicensed;
                }),
                catchError(error => {
                    console.log(error);
                    return of<boolean>(false);
                }));
    }
}

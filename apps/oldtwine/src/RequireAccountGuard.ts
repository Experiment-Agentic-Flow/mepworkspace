import { Injectable } from "@angular/core";
import { CanLoad, Router, Route, NavigationExtras, ActivatedRoute } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { Observable, of } from "rxjs";
import { map, catchError } from "rxjs/operators";
import { WindowProvider } from "./common/utilities/WindowProvider";

/**
 * A navigation guard that requires the user have an active account before
 * being able to access an area.
 */
@Injectable({ providedIn: "root" })
export class RequireAccountGuard implements CanLoad {

    private static _currentAccount?: Account;
    get currentAccount(): Account | undefined {
        return RequireAccountGuard._currentAccount;
    }

    static clearAccount(): void {
        RequireAccountGuard._currentAccount = undefined;
    }

    constructor(
        private readonly _router: Router,
        private readonly _httpClient: HttpClient,
        private readonly _window: WindowProvider) {

    }

    private originalDestination: string;

    canLoad(route: Route): Observable<boolean> {

        if (RequireAccountGuard._currentAccount)
            return of<boolean>(true);

        return this._httpClient
            .get<Account>("api/common/users/me/activeaccount")
            .pipe(
                // TODO: Might consider using retry operator here to avoid nasty failures.
                map(data => {
                    if (data != undefined) {
                        // NOTE: Intellisense complains about not being able to convert Object to Account, but data should be Account.
                        // I think it is an issue in the resharper intellisense.
                        RequireAccountGuard._currentAccount = data;
                        return true;
                    }

                    // The user does not have an active account.  Redirect so that they can select an account.
                    const navigationExtras: NavigationExtras = {
                        queryParams: { 'redirectUrl':  this._window.location.pathname }
                    };
                    this._router.navigate(["selectaccount"], navigationExtras);
                        return false;
                    }),
                    catchError(error => {
                        console.log(error);
                        return of(false);
                }));
    }
}

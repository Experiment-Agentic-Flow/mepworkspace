import { Component, OnDestroy } from "@angular/core";
import { Location } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Router, ActivatedRoute } from "@angular/router";
import { Subscription } from "rxjs";
import { map } from "rxjs/operators";

@Component({
    selector: "account-select",
    templateUrl: "./AccountSelectComponent.html",
    styleUrls: [
        "./AccountSelectComponent.css"
    ]
})
export class AccountSelectComponent implements OnDestroy {

    constructor(
        private readonly _httpClient: HttpClient,
        private readonly _location: Location,
        private readonly _router: Router,
        route: ActivatedRoute) {

        const requestUrl = this._location.prepareExternalUrl("api/common/users/me/accounts");
        this._httpClient.get<Account[]>(requestUrl)
            .subscribe(
                data => this.availableAccounts = data,
                error => console.log(error));

        this._paramSubscription = route.queryParamMap.pipe(map(params => params.get('redirectUrl')))
            .subscribe(data => this._redirectUrl = data as string);
    }

    ngOnDestroy(): void { this._paramSubscription.unsubscribe(); }

    private _paramSubscription: Subscription;
    private _redirectUrl: string;

    availableAccounts: Account[];

    selectAccount(accountId: string): void {
        const requestUrl = this._location.prepareExternalUrl(`api/common/users/me/activeaccount/${accountId}`);
        this._httpClient.put(requestUrl, null)
            .subscribe(
                data => this._router.navigateByUrl(this._redirectUrl || ""),
                error => console.log(error));
    }
}

class Account {
    name: string;
    id: string;
}

import { Injectable } from "@angular/core";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { WebViewService } from "./web-view-service";
import { Subscription } from "rxjs";
import { MepAuthenticateFacade } from "libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade";


@Injectable(
    { providedIn: 'root' }
)

export class ElectricalDomainAuthService {
    private webViewSubscription: Subscription | undefined;
    private accessMode: string = accessModeAuthentication;
    private injectedAccessToken: string | null = null;


    getAccessMode(): string {
        return this.accessMode;
    }

    setExternalMode() {
        this.subscribeToInjectedAccessToken();
        this.accessMode = accessModeExternal;
        this.requestExternalAccessToken();
    }

    private subscribeToInjectedAccessToken() {
        this.webViewSubscription?.unsubscribe();
        this.webViewSubscription = this.webViewService.webViewMessage.subscribe((message) => {
            if (message.type.toLowerCase() === "provideaccesstoken") {
                this.injectedAccessToken = message.data.accessToken;
            }
        });
    }

    requestExternalAccessToken() {
        this.webViewService.postMessage({ type: "getAccessToken", data: null });
    }

    setQueryParameterMode(accessToken: string) {
        this.subscribeToInjectedAccessToken();
        this.accessMode = accessModeExternal;
        this.injectedAccessToken = accessToken;
    }

    setAuthenticateMode() {
        this.accessMode = accessModeAuthentication;
        this.injectedAccessToken = null;
        this.webViewSubscription?.unsubscribe();
    }

    constructor(private webViewService: WebViewService, private mepAuthFacade: MepAuthenticateFacade) { }

    getAccessToken(): string | null {
        if (this.accessMode === accessModeExternal) {
            return this.injectedAccessToken;
        } else {
            return this.getMepAuthToken();
        }
    }

    private getMepAuthToken(): string | null {
        let token = null;
        token = localStorage.getItem(accessTokenConstant);
        if (token == null || token == undefined) {
            this.mepAuthFacade.token$.pipe().subscribe(x => token = x);

            if (token != null && token != undefined) {
                localStorage.setItem(accessTokenConstant, token);
            }
        }
        return token;
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
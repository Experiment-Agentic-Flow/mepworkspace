import { Injectable } from "@angular/core";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { WebViewService, WebViewMessage } from "./web-view-service";
import { Subscription } from "rxjs";


@Injectable(
    { providedIn: 'root' }
)

export class ElectricalDomainAuthService{    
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
        this.webViewService.postMessage({type: "getAccessToken", data: null});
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

    constructor(private webViewService: WebViewService) {}

    getAccessToken() : string | null {
        if (this.accessMode === accessModeExternal) {
            return this.injectedAccessToken;
        } else {
            return localStorage.getItem(accessTokenConstant);
        }
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
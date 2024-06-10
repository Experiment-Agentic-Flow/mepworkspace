import { Injectable } from "@angular/core";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { WebViewService, WebViewMessage } from "./web-view-service";
import { Observable, Subscription } from "rxjs";


@Injectable(
    { providedIn: 'root' }
)

export class ElectricalDomainAuthService{    
    private webViewSubscription: Subscription | undefined;
    private accessMode: string = accessModeAuthentication;

    getAccessMode(): string {
        return this.accessMode;
    }

    setExternalMode() {
        this.webViewSubscription = this.webViewService.webViewMessage.subscribe((message) => {
            if (message.type.toLowerCase() === "provideaccesstoken") {
                localStorage.setItem(accessTokenConstant, message.data.accessToken);
            }
        });
        this.accessMode = accessModeExternal;
        this.webViewService.postMessage({type: "getAccessToken", data: null});
    }

    setQueryParameterMode() {
        this.accessMode = accessModeQueryParameter;
    }

    constructor(private webViewService: WebViewService) {}

    getAccessToken() : string | null {
        let token = localStorage.getItem(accessTokenConstant);
        return token;
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
export const accessModeQueryParameter = 'QueryParameter';
import { Injectable } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { BehaviorSubject } from "rxjs";
import { ClientAppInfo, WebViewMessage, WebViewService } from "./web-view-service";
import { MepAuthenticateFacade } from "libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade";
import { TokenStorageService } from "./token-storage.service";

@Injectable(
    { providedIn: 'root' }
)
export class ElectricalDomainAuthService {
    private accessMode: string = accessModeAuthentication;
    private injectedAccessToken: string | null = null;
    private readonly _clientAppInfoReceived = new BehaviorSubject<ClientAppInfo | undefined>(undefined);

    public clientAppInfo = this._clientAppInfoReceived.asObservable();

    constructor(private webViewService: WebViewService, private mepAuthFacade: MepAuthenticateFacade, private tokenStorageService: TokenStorageService) { 
      this.webViewService.webViewMessage
        .pipe(takeUntilDestroyed())
        .subscribe((message: WebViewMessage) => {
          const type = message.type.toLowerCase();
          if (type === 'provideaccesstoken') {
            this.injectedAccessToken = message.data.accessToken;
          } 
          else if (type === 'provideclientappinfo') {
            this._clientAppInfoReceived.next(message.data as ClientAppInfo);
          }
        });
    }

    getAccessMode(): string {
        return this.accessMode;
    }

    setExternalMode() {
        this.accessMode = accessModeExternal;
        this.requestExternalAccessToken();
        this.requestClientAppInfo();
    }

    requestExternalAccessToken() {
        this.webViewService.postMessage({ type: "getAccessToken", data: null });
    }

    requestClientAppInfo() {
        this.webViewService.postMessage({ type: "getClientAppInfo", data: null });
    }

    setQueryParameterMode(accessToken: string) {
        this.accessMode = accessModeExternal;
        this.injectedAccessToken = accessToken;
    }

    getAccessToken(): string | null {
        if (this.accessMode === accessModeExternal) {
            return this.injectedAccessToken;
        } else {
            return this.getMepAuthToken();
        }
    }

    private getMepAuthToken(): string | null {
        let token = this.tokenStorageService.getToken();
        if (token == null || token == undefined) {
            this.mepAuthFacade.token$.pipe().subscribe(x => token = x);

            if (token != null && token != undefined) {
                this.tokenStorageService.setToken(token);
            }
        }
        return token;
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
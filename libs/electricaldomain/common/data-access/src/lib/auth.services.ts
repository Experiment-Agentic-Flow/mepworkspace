import { Injectable, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { BehaviorSubject, firstValueFrom, interval, ReplaySubject } from "rxjs";
import { ClientAppInfo, WebViewMessage, WebViewService } from "./web-view-service";
import { MepAuthenticateFacade } from "libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade";
import { TokenStorageService } from "./token-storage.service";
import { accessTokenConstant } from "./common.models";

@Injectable(
    { providedIn: 'root' }
)
export class ElectricalDomainAuthService {
    private accessMode: string = accessModeAuthentication;
    private injectedAccessToken: string | null = null;
    private readonly _clientAppInfoReceived = new BehaviorSubject<ClientAppInfo | undefined>(undefined);
    private readonly _tokenRefreshed$ = new ReplaySubject<string>(1); // Buffer last token so late subscribers get it
    private readonly TOKEN_REFRESH_INTERVAL_MS = 45 * 60 * 1000; // Proactively refresh every 45 minutes

    public clientAppInfo = this._clientAppInfoReceived.asObservable();
    /** Emits the new access token each time the CEF browser provides one. */
    public readonly tokenRefreshed$ = this._tokenRefreshed$.asObservable();

    constructor(
        private webViewService: WebViewService,
        private mepAuthFacade: MepAuthenticateFacade,
        private destroyRef: DestroyRef
    ) { 
      this.webViewService.webViewMessage
        .pipe(takeUntilDestroyed())
        .subscribe((message: WebViewMessage) => {
          const type = message.type.toLowerCase();
          if (type === 'provideaccesstoken') {
            this.injectedAccessToken = message.data.accessToken;
            this._tokenRefreshed$.next(message.data.accessToken);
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
        // Proactively refresh the token before it expires so 401s never occur
        interval(this.TOKEN_REFRESH_INTERVAL_MS)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.requestExternalAccessToken();
            });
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
        const token = this.accessMode === accessModeExternal 
            ? this.injectedAccessToken 
            : this.getMepAuthToken();
        return token;
    }

    private getMepAuthToken(): string | null {
        let token = localStorage.getItem(accessTokenConstant);
        if (!token) {
            firstValueFrom(this.mepAuthFacade.token$)
                .then(storeToken => {
                    if (storeToken) {
                        localStorage.setItem(accessTokenConstant, storeToken);
                    }
                })
                .catch(() => {
                  console.error('Error retrieving token');
                });
        }
        return token;
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
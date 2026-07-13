import { Injectable, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { BehaviorSubject, interval, ReplaySubject } from "rxjs";
import { take } from "rxjs/operators";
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
    private readonly _tokenRefreshed$ = new ReplaySubject<string>(1); // Buffer last token so late subscribers get it
    private readonly TOKEN_REFRESH_INTERVAL_MS = 45 * 60 * 1000; // Proactively refresh every 45 minutes

    public clientAppInfo = this._clientAppInfoReceived.asObservable();
    /** Emits the new access token each time the CEF browser provides one. */
    public readonly tokenRefreshed$ = this._tokenRefreshed$.asObservable();

    constructor(
        private webViewService: WebViewService,
        private mepAuthFacade: MepAuthenticateFacade,
                private tokenStorageService: TokenStorageService,
        private destroyRef: DestroyRef
    ) { 
            this.mepAuthFacade.sessionToken$
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe((sessionToken) => {
                    const token = sessionToken?.accessToken;
                    if (token) {
                        this.tokenStorageService.setToken(token);
                    }
                });

      this.webViewService.webViewMessage
                .pipe(takeUntilDestroyed(this.destroyRef))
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
        if (this.accessMode === accessModeExternal) {
            return this.injectedAccessToken;
        } else {
            return this.getMepAuthToken();
        }
    }

    private getMepAuthToken(): string | null {
        let token = this.tokenStorageService.getToken();
        if (token == null || token == undefined) {
            this.mepAuthFacade.token$.pipe(take(1)).subscribe(x => token = x);

            if (token != null && token != undefined) {
                this.tokenStorageService.setToken(token);
            }
        }
        return token;
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
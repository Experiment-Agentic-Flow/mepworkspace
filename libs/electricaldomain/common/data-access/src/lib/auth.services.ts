import { Injectable, DestroyRef } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { accessTokenConstant } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { MepAuthenticateFacade } from "libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade";
import { BehaviorSubject, interval, ReplaySubject } from "rxjs";
import { take } from "rxjs/operators";
import { ClientAppInfo, WebViewMessage, WebViewService } from "./web-view-service";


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
          console.log('[AUTH-SERVICE] Received WebView message:', { type, hasData: !!message.data });
          if (type === 'provideaccesstoken') {
            const tokenLength = message.data?.accessToken?.length || 0;
            console.log('[AUTH-SERVICE] ✅ New access token received from CEF', { tokenLength });
            this.injectedAccessToken = message.data.accessToken;
            this._tokenRefreshed$.next(message.data.accessToken);
          } 
          else if (type === 'provideclientappinfo') {
            console.log('[AUTH-SERVICE] Client app info received');
            this._clientAppInfoReceived.next(message.data as ClientAppInfo);
          }
          else {
            console.warn('[AUTH-SERVICE] Unknown message type:', type);
          }
        });
    }

    getAccessMode(): string {
        console.log('[AUTH-SERVICE] getAccessMode():', this.accessMode);
        return this.accessMode;
    }

    setExternalMode() {
        console.log('[AUTH-SERVICE] 🔧 Setting external mode and starting proactive refresh (every 45 min)');
        this.accessMode = accessModeExternal;
        this.requestExternalAccessToken();
        this.requestClientAppInfo();
        // Proactively refresh the token before it expires so 401s never occur
        interval(this.TOKEN_REFRESH_INTERVAL_MS)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                console.log('[AUTH-SERVICE] ⏰ Proactive refresh timer fired - requesting new token...');
                this.requestExternalAccessToken();
            });
    }

    requestExternalAccessToken() {
        console.log('[AUTH-SERVICE] 📤 Requesting new access token from CEF browser...');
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
        console.log('[AUTH-SERVICE] getAccessToken() called', { 
            accessMode: this.accessMode, 
            hasToken: !!token,
            tokenLength: token?.length || 0 
        });
        return token;
    }

    private getMepAuthToken(): string | null {
        let token = null;
        token = localStorage.getItem(accessTokenConstant);
        if (token == null || token == undefined) {
            this.mepAuthFacade.token$.pipe(take(1)).subscribe(x => token = x);

            if (token != null && token != undefined) {
                localStorage.setItem(accessTokenConstant, token);
            }
        }
        return token;
    }
}

export const accessModeAuthentication = 'Authenticate';
export const accessModeExternal = 'External';
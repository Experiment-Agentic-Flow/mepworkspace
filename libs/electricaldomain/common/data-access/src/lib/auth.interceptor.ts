import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, timer, throwError, Subject } from "rxjs";
import { RetryConfig, retry, tap, catchError, switchMap, take, timeout } from 'rxjs/operators';
import { ElectricalDomainAuthService } from "./auth.services";
import { WebViewService } from "./web-view-service";

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {
  private readonly TOKEN_REQUEST_TIMEOUT_MS = 10000; // 10 seconds to wait for new token
  private tokenRefreshInProgress$ = new Subject<string>();
  private isRefreshingToken = false;

  constructor(
    private readonly authService: ElectricalDomainAuthService,
    private readonly webViewService: WebViewService
  ) {
    // Listen for new tokens provided by the CEF browser
    this.webViewService.webViewMessage.subscribe((message) => {
      if (message.type.toLowerCase() === 'provideaccesstoken') {
        this.tokenRefreshInProgress$.next(message.data.accessToken);
      }
    });
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('[AUTH-INTERCEPTOR] Intercepted Incoming Request', req.url);

    let token = this.authService.getAccessToken();

    if (token !== null) {
      const authreq = req.clone({
        setHeaders: { 'Authorization': `Bearer ${token}` }
      });

      return next.handle(authreq).pipe(
        tap((httpEvent) => console.log("[AUTH-INTERCEPTOR] HttpEvent", httpEvent)),
        catchError((error: HttpErrorResponse) => {
          // Handle 401 Unauthorized - token expired
          if (error.status === 401) {
            console.warn('[AUTH-INTERCEPTOR] Received 401 Unauthorized. Attempting token refresh...', error);
            return this.handle401Error(req, next);
          }
          
          // For other errors, retry normally
          return this.retryOtherErrors(error);
        })
      );
    } else {
      return next.handle(req).pipe(
        tap((nullAccessTokenHttpEvent) => console.log("[AUTH-INTERCEPTOR] NullAccessToken HttpEvent", nullAccessTokenHttpEvent)),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            console.warn('[AUTH-INTERCEPTOR] Received 401 with null token. Attempting token refresh...', error);
            return this.handle401Error(req, next);
          }
          return this.retryOtherErrors(error);
        })
      );
    }
  }

  /**
   * Handles 401 errors by requesting a new token from the CEF browser and retrying the request
   */
  private handle401Error(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // If a token refresh is already in progress, wait for it instead of requesting another one
    if (this.isRefreshingToken) {
      console.log('[AUTH-INTERCEPTOR] Token refresh already in progress, waiting for new token...');
      return this.tokenRefreshInProgress$.pipe(
        take(1),
        timeout(this.TOKEN_REQUEST_TIMEOUT_MS),
        switchMap((newToken) => {
          console.log('[AUTH-INTERCEPTOR] New token received, retrying original request');
          return this.retryRequestWithToken(req, next, newToken);
        }),
        catchError((err) => {
          console.error('[AUTH-INTERCEPTOR] Timeout waiting for token refresh', err);
          return throwError(() => new Error('Token refresh timeout'));
        })
      );
    }

    // Start token refresh
    this.isRefreshingToken = true;
    console.log('[AUTH-INTERCEPTOR] Requesting new token from CEF browser...');
    this.authService.requestExternalAccessToken();

    return this.tokenRefreshInProgress$.pipe(
      take(1),
      timeout(this.TOKEN_REQUEST_TIMEOUT_MS),
      tap(() => {
        this.isRefreshingToken = false;
      }),
      switchMap((newToken) => {
        console.log('[AUTH-INTERCEPTOR] New token received, retrying original request');
        return this.retryRequestWithToken(req, next, newToken);
      }),
      catchError((err) => {
        this.isRefreshingToken = false;
        console.error('[AUTH-INTERCEPTOR] Failed to refresh token. Error:', err);
        return throwError(() => new Error('Token refresh failed'));
      })
    );
  }

  /**
   * Retries the original request with a new token
   */
  private retryRequestWithToken(
    req: HttpRequest<any>,
    next: HttpHandler,
    newToken: string
  ): Observable<HttpEvent<any>> {
    const authreq = req.clone({
      setHeaders: { 'Authorization': `Bearer ${newToken}` }
    });

    console.log('[AUTH-INTERCEPTOR] Retrying request with new token for URL:', authreq.url);
    
    return next.handle(authreq).pipe(
      tap(() => console.log('[AUTH-INTERCEPTOR] Retry successful')),
      catchError((error) => {
        console.error('[AUTH-INTERCEPTOR] Retry failed:', error);
        // Don't retry again to avoid infinite loops
        return throwError(() => error);
      })
    );
  }

  /**
   * Retries other (non-401) errors with the standard retry logic
   */
  private retryOtherErrors(error: HttpErrorResponse): Observable<never> {
    console.log("[AUTH-INTERCEPTOR] Retrying due to non-401 error", error.status);
    return throwError(() => error);
  }
}

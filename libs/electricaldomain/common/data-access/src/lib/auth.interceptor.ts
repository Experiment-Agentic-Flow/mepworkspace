import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, throwError } from "rxjs";
import { catchError, switchMap, take, tap, timeout } from 'rxjs/operators';
import { ElectricalDomainAuthService } from "./auth.services";

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {
  private readonly TOKEN_REQUEST_TIMEOUT_MS = 10000; // 10 seconds to wait for CEF response
  private isRefreshingToken = false;

  constructor(private readonly authService: ElectricalDomainAuthService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getAccessToken();
    console.log('[AUTH-INTERCEPTOR] Intercepting request:', { url: req.url, hasToken: !!token });

    const authReq = token
      ? req.clone({ setHeaders: { 'Authorization': `Bearer ${token}` } })
      : req;

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        console.log('[AUTH-INTERCEPTOR] HTTP error received:', { status: error.status, url: req.url });
        if (error.status === 401) {
          console.warn('[AUTH-INTERCEPTOR] ❌ 401 Unauthorized — requesting new token from CEF browser...', req.url);
          return this.handle401Error(req, next);
        }
        console.log('[AUTH-INTERCEPTOR] Non-401 error, passing through:', error.status);
        return throwError(() => error);
      })
    );
  }

  private handle401Error(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (this.isRefreshingToken) {
      // Another concurrent request already triggered a refresh — wait for its result
      console.log('[AUTH-INTERCEPTOR] ⏳ Refresh already in progress, waiting for new token...');
      return this.authService.tokenRefreshed$.pipe(
        take(1),
        timeout(this.TOKEN_REQUEST_TIMEOUT_MS),
        switchMap((newToken) => {
          console.log('[AUTH-INTERCEPTOR] ✅ Received new token from concurrent refresh, retrying...');
          return this.retryWithToken(req, next, newToken);
        }),
        catchError((err) => {
          console.error('[AUTH-INTERCEPTOR] ⏱️ Timed out waiting for in-progress token refresh', err);
          return throwError(() => err);
        })
      );
    }

    this.isRefreshingToken = true;
    console.log('[AUTH-INTERCEPTOR] 📤 Triggering token refresh...');
    this.authService.requestExternalAccessToken();

    return this.authService.tokenRefreshed$.pipe(
      take(1),
      timeout(this.TOKEN_REQUEST_TIMEOUT_MS),
      tap((token) => { 
        console.log('[AUTH-INTERCEPTOR] ✅ New token received, resetting refresh flag');
        this.isRefreshingToken = false; 
      }),
      switchMap((newToken) => {
        console.log('[AUTH-INTERCEPTOR] Retrying original request with fresh token...');
        return this.retryWithToken(req, next, newToken);
      }),
      catchError((err) => {
        this.isRefreshingToken = false;
        console.error('[AUTH-INTERCEPTOR] ❌ Token refresh failed or timed out after 10 seconds', err);
        return throwError(() => err);
      })
    );
  }

  private retryWithToken(req: HttpRequest<any>, next: HttpHandler, token: string): Observable<HttpEvent<any>> {
    console.log('[AUTH-INTERCEPTOR] 🔄 Retrying request with refreshed token:', req.url);
    const retryReq = req.clone({ setHeaders: { 'Authorization': `Bearer ${token}` } });
    return next.handle(retryReq).pipe(
      tap((event) => console.log('[AUTH-INTERCEPTOR] ✨ Retry successful!')),
      catchError((err) => {
        console.error('[AUTH-INTERCEPTOR] Retry failed:', err.status);
        return throwError(() => err);
      })
    );
  }
}


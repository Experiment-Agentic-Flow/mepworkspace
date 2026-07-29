import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, RetryConfig, retry, throwError, timer } from 'rxjs';
import { catchError, switchMap, take, tap, timeout } from 'rxjs/operators';
import { ElectricalDomainAuthService } from './auth.services';

const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const TRANSIENT_RETRY_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

export const shouldRetry =
  (method: string) =>
  (error: HttpErrorResponse, retryCount: number): Observable<number> => {
    if (error.status === 401) {
      return throwError(() => error);
    }

    if (!IDEMPOTENT_METHODS.has(method.toUpperCase())) {
      return throwError(() => error);
    }

    if (!TRANSIENT_RETRY_STATUS_CODES.has(error.status)) {
      return throwError(() => error);
    }

    return timer(retryCount * 1000);
  };

export const buildRetryConfig = (method: string): RetryConfig => ({
  count: 4,
  delay: shouldRetry(method),
  resetOnSuccess: false,
});

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {
  private readonly TOKEN_REQUEST_TIMEOUT_MS = 10000; // 10 seconds to wait for CEF response
  private isRefreshingToken = false;

  constructor(private readonly authService: ElectricalDomainAuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Intercepted Incoming Request', req);
    const token = this.authService.getAccessToken();
    const retryConfig = buildRetryConfig(req.method);
    if (token) {
      const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
      return next.handle(authReq).pipe(
        tap((httpEvent) => console.log('HttpEvent', httpEvent)),
        retry(retryConfig),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            return this.handle401Error(req, next);
          }
          return throwError(() => error);
        })
      );
    } else {
      return next.handle(req).pipe(
        retry(retryConfig),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            return this.handle401Error(req, next);
          }
          return throwError(() => error);
        })
      );
    }
  }

  private handle401Error(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (this.isRefreshingToken) {
      // Another request already triggered a refresh and wait for its result
      return this.authService.tokenRefreshed$.pipe(
        take(1),
        timeout(this.TOKEN_REQUEST_TIMEOUT_MS),
        switchMap((newToken) => {
          return this.retryWithToken(req, next, newToken);
        }),
        catchError((err) => {
          return throwError(() => err);
        })
      );
    }

    this.isRefreshingToken = true;
    this.authService.requestExternalAccessToken();

    return this.authService.tokenRefreshed$.pipe(
      take(1),
      timeout(this.TOKEN_REQUEST_TIMEOUT_MS),
      tap(() => {
        this.isRefreshingToken = false;
      }),
      switchMap((newToken) => {
        return this.retryWithToken(req, next, newToken);
      }),
      catchError((err) => {
        this.isRefreshingToken = false;
        return throwError(() => err);
      })
    );
  }

  private retryWithToken(req: HttpRequest<any>, next: HttpHandler, token: string): Observable<HttpEvent<any>> {
    const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    return next.handle(retryReq).pipe(
      catchError((err) => {
        return throwError(() => err);
      })
    );
  }
}

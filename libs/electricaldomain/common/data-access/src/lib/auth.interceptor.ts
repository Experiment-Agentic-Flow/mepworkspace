import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, RetryConfig, retry, throwError, timer } from "rxjs";
import { catchError, switchMap, take, tap, timeout } from 'rxjs/operators';
import { ElectricalDomainAuthService } from "./auth.services";

export const shouldRetry = (error: HttpErrorResponse, retryCount: number): Observable<number> => {
  console.log("shouldRetry retryCount", retryCount);
  console.log("shouldRetry error", error);
  return timer(retryCount * 1000);
};

export const retryConfig: RetryConfig = {
  count: 4,
  delay: shouldRetry,
  resetOnSuccess: false,
};

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {
  private readonly TOKEN_REQUEST_TIMEOUT_MS = 10000; // 10 seconds to wait for CEF response
  private isRefreshingToken = false;

  constructor(private readonly authService: ElectricalDomainAuthService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getAccessToken();
    if (token) {
      const authReq = req.clone({ setHeaders: { 'Authorization': `Bearer ${token}` } });
      return next.handle(authReq).pipe(
        tap((httpEvent) => console.log("HttpEvent", httpEvent)),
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
        tap((nullAccessTokenHttpEvent) => console.log("NullAccessToken HttpEvent", nullAccessTokenHttpEvent)),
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
    const retryReq = req.clone({ setHeaders: { 'Authorization': `Bearer ${token}` } });
    return next.handle(retryReq).pipe(
      catchError((err) => {
        return throwError(() => err);
      })
    );
  }
}


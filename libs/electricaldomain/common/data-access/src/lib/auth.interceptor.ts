import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, timer } from "rxjs";
import { RetryConfig, retry, tap } from 'rxjs/operators';
import { ElectricalDomainAuthService } from "./auth.services";

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {

  constructor(private readonly authService: ElectricalDomainAuthService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Intercepted Incoming Request', req);

    let token = this.authService.getAccessToken();

    if (token !== null) {
      const authreq = req.clone({
        setHeaders: { 'Authorization': `Bearer ${token}` }
      });
      // console.log('Intercepted Outgoing Request', authreq);

      return next.handle(authreq).pipe(
        tap((httpEvent) => console.log("HttpEvent", httpEvent)),
        retry(retryConfig)
      );
    } else {
      return next.handle(req).pipe(
        tap((nullAccessTokenHttpEvent) => console.log("NullAccessToken HttpEvent", nullAccessTokenHttpEvent)),
        retry(retryConfig)
      );
    }
  }
}

// A custom method to check whether we should retry a request or not:
export const shouldRetry = (error: HttpErrorResponse, retryCount: number): Observable<number> => {
  console.log("shouldRetry retryCount", retryCount);
  console.log("shouldRetry error", error);

  // if ((error.status == 404) || (error.status >= 500)) {
  //   // Adding a timer from RxJS to return an Observable to delay the retry.
  //   return timer(retryCount * 1000);
  // }
  // else {
  //   throw error;
  // }
  return timer(retryCount * 1000);
}

export const retryConfig: RetryConfig = {
  count: 4,
  delay: shouldRetry,
  resetOnSuccess: false,
}

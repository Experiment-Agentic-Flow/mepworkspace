import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, of, throwError } from "rxjs";
import { RetryConfig, retry, tap } from 'rxjs/operators';
import { ElectricalDomainAuthService } from "./auth.services";

export const retryConfig: RetryConfig = {
  count: 4,
  delay: 2000,
  resetOnSuccess: false,
}

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {

  constructor(private readonly authService: ElectricalDomainAuthService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Incoming request', req);
    let token = this.authService.getAccessToken();
    if (token !== null) {
      const authreq = req.clone({
        setHeaders: { 'Authorization': `Bearer ${token}` }
      });
      console.log('Outgoing request', authreq);
      return next.handle(authreq).pipe(tap((error) => console.log("Error", error)),retry(retryConfig))
    }
    else {
      return next.handle(req).pipe(tap((error) => console.log("Error", error)),retry(retryConfig));
    }
  }
}

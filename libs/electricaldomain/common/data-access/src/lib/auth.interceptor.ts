import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, of, from, lastValueFrom, throwError } from "rxjs";
import { RetryConfig, catchError, retry, retryWhen, tap } from 'rxjs/operators';
import { ElectricalDomainAuthService, accessModeExternal } from "./auth.services";

export const retryConfig: RetryConfig = {
  count: 4,
  delay: 2000,
  resetOnSuccess: false,
}

@Injectable()
export class ElectricalDomainAuthInterceptor implements HttpInterceptor {

  constructor(private readonly authService: ElectricalDomainAuthService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let token = this.authService.getAccessToken();    
    console.log('Incoming request', req);
    if(token !== null) {
      const authreq = req.clone({
        setHeaders: { 'Authorization' : `Bearer ${token}` }
      });
      console.log('Outgoing request', authreq);
      return next.handle(authreq).pipe(tap((error) => console.log("Error", error)),retry(retryConfig));
    } else {
      return next.handle(req).pipe(tap((error) => console.log("Error", error)),retry(retryConfig));
    }
  }
}

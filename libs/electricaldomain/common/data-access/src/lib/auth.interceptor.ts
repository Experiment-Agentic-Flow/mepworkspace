import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, throwError } from "rxjs";
import { ElectricalDomainAuthService } from "./auth.services";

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
      return next.handle(authreq);
    }
    else {
      return next.handle(req);
    }
  }
}

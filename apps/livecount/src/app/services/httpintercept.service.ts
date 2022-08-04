import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HttpInterceptService implements HttpInterceptor {
  private token: string;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    this.mepAuthenticateFacade.token$.pipe().subscribe((data) => {
      this.token = data;
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;
    const skipIntercept = request.headers?.has('skipIntercept');

    if (skipIntercept) {
      finalRequest = request.clone({ headers: request.headers.delete('skipIntercept', 'true') });
    } else if (!request.headers.has('Authorization') && this.token) {
      finalRequest = request.clone({
        setHeaders: {
          Authorization: `Bearer ${this.token}`
        },
      });
    }

    return next.handle(finalRequest);
  }
}

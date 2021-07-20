import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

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

    if (!request.headers.has('Authorization') && this.token) {
      finalRequest = request.clone({
        setHeaders: {
          Authorization: this.token,
          "Application-Id": "livecount-next"
        },
      });
    }

    return next.handle(finalRequest);
  }
}

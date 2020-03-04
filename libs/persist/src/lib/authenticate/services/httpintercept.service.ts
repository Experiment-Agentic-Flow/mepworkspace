import { catchError, map } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, combineLatest } from 'rxjs';
import { LicenseFacade } from '../../+state/license/license.facade';
import { AuthFacade } from '../../+state/authenticate/auth.facade';
import { TrimbleLicense } from '@hcworkspace/meplicense';

@Injectable({
  providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
  private token: string;
  private license: TrimbleLicense;

  constructor(private router: Router, private licenseFacade: LicenseFacade, private authFacade: AuthFacade, private logsFacade: LogsFacade) {
    this.authFacade.token$.pipe(
    ).subscribe(data => {
      this.token = data;
    });

    this.licenseFacade.license$.pipe(
    ).subscribe(data => {
      this.license = data;
    })
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;

    if (this.license && this.token) {
      finalRequest = request.clone({
        setHeaders: {
          'Authorization': this.token,
          'x-licenseid': this.license.id
        },
      });
    }
    else if (this.token) {
      finalRequest = request.clone({
        setHeaders: {
          'Authorization': this.token
        },
      });
    }

    return next.handle(finalRequest).pipe(
      catchError(err => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.router.navigate(['login']);
        }
        else {
          this.logsFacade.saveLog(err.message, 'error');
        }
        return throwError(err);
      })
    )
  }
}

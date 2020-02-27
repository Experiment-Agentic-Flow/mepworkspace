import { catchError, map } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, combineLatest } from 'rxjs';
import { LicenseFacade } from '../../+state/license/license.facade';
import { AuthFacade } from '../../+state/authenticate/auth.facade';

@Injectable({
    providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
    private headers = {};
    constructor(private router: Router, private licenseFacade: LicenseFacade, private authFacade: AuthFacade, private logsFacade: LogsFacade) {
        combineLatest(this.authFacade.token$, this.licenseFacade.license$).pipe(
            map(([token, license]) => {
                // Spread operator will only deconstruct where the condition is met.
                const headers = {
                    ...(token) && { Authorization: token },
                    ...(license) && { ['x-licenseid']: license.id }
                }
                return headers;
            })
        ).subscribe(headers => {
            this.headers = headers
        });
    }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        const finalRequest = request.clone({ setHeaders: this.headers });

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
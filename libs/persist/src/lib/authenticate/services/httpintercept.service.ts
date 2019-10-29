
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { LicenseFacade } from '../../+state/license/license.facade';
import { AuthFacade } from '../../+state/authenticate/auth.facade';
import { watch } from 'rxjs-watcher';
import { TrimbleLicense } from '../../+state/license/license.reducer';

@Injectable({
    providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {


    token: string;
    license: TrimbleLicense;

    constructor(private router: Router, private licenseFacade: LicenseFacade, private authFacade: AuthFacade,
        private logsFacade: LogsFacade) {

        this.authFacade.token$.pipe(
            watch('auth token')

        ).subscribe(data => {
            this.token = data;
        });

        this.licenseFacade.license$.pipe(
            watch('license')
        ).subscribe(data => {
            this.license = data;
        })
    }



    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        let finalRequest = request;
        //TODO: exclude ipify address because of CORS errors - until we will have or own IP Service
        if (this.license && this.token && finalRequest.url !== "https://api.ipify.org?format=json") {
            finalRequest = request.clone({
                setHeaders: {
                    'Authorization': this.token,
                    'x-licenseid': this.license.id
                },
            });
        }
        else if (this.token && finalRequest.url !== "https://api.ipify.org?format=json") {
            finalRequest = request.clone({
                setHeaders: {
                    'Authorization': this.token
                },
            });
        }

        return next.handle(finalRequest).pipe(

            catchError(err => {

                let errorMessage = '';
                if (err.error instanceof ErrorEvent) {
                    // client-side error
                    errorMessage = `Error: ${err.error.message}`;
                } else {
                    // server-side error
                    errorMessage = `Error Code: ${err.status}\nMessage: ${err.message}`;
                }

                this.logsFacade.saveLog(err.message, 'error');

                if (err instanceof HttpErrorResponse && err.status === 401) {
                    this.router.navigate(['login']);
                }
                return throwError(err);
            })
        )
    }
}

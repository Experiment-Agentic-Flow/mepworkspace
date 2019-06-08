
import {switchMap, take,  catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';


import { AuthState } from '../../+state/authenticate/reducers/auth.reducer';
@Injectable({
    providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
    // private copiedRequest: HttpRequest<any>

    constructor(private router: Router, private store: Store<{auth: AuthState}>,
        private logsFacade: LogsFacade) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        //console.log('Intercepted', request);

        // devnote: store.select sets up an ongoing subscription to our store and whenever we change the state store.select
        // will fire and then it will extact a token in request.clone and send the request in the next.handle

        // this is not what we want, so we overcome that with the additional take(1) operator which means
        // only get this value once and unsubscribes after completing getting the one value
        return this.store.select('auth').pipe(
            take(1),
            // devnote: swicthmap allows us not to return an observable wrapped into a new observable; instead
            // of wrapping the observable into a new returned observable,
            // lets us simply use the return value which already is an observable

            switchMap((authState: AuthState) => {
                // devnote: have to dummy the header because mepvalidaton looks for a not null bearer
                // token value regardless if the endpoint requires authorization
                let headerValue = 'dummyToken';
                // dev note..if logic here so we don't fail on login page where we don't yet have the accessToken
                if (authState.authenticated) {
                    headerValue = 'Bearer ' + `${authState.token.accessToken}`;
                }

                const copiedRequest = request.clone({
                    setHeaders: {
                        'Authorization': headerValue
                    },
                });

                return next.handle(copiedRequest).pipe(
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
                );
            }),);
    }
}

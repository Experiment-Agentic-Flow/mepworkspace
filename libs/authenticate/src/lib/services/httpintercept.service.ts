import { ToastService } from '@hcworkspace/toast';
import { Injectable } from '@angular/core';
import { CreateComponentOptions } from '@angular/core/src/render3/component';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import * as fromApp from '../store/app.reducer';
import * as fromUserReducers from '../+state/user.reducer';
import * as fromUserActions from '../+state/user.actions';
import { catchError } from 'rxjs/operators';
import 'rxjs/add/operator/switchMap';
import 'rxjs/add/operator/take';
@Injectable({
    providedIn: 'root'
})
export class HttpinterceptService implements HttpInterceptor {
    // private copiedRequest: HttpRequest<any>

    constructor(private router: Router, private toasterService: ToastService, private store: Store<fromApp.AppState>,
        private toastService: ToastService) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        console.log('Intercepted', request);

        // devnote: store.select sets up an ongoing subscription to our store and whenever we change the state store.select
        // will fire and then it will extact a token in request.clone and send the request in the next.handle

        // this is not what we want, so we overcome that with the additional take(1) operator which means
        // only get this value once and unsubscribes after completing getting the one value
        return this.store.select('auth')
            .take(1)
            // devnote: swicthmap allows us not to return an observable wrapped into a new observable; instead
            // of wrapping the observable into a new returned observable,
            // lets us simply use the return value which already is an observable

            .switchMap((authState: fromUserReducers.UserState) => {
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
                        if (err instanceof HttpErrorResponse && err.status === 0) {
                            console.log('Check Your Internet Connection And Try again Later');
                            this.toastService.error('error status 0: ' + err.status);
                        } else if (err instanceof HttpErrorResponse && err.status === 401) {
                            this.toastService.error('error status 401: ' + err.status);
                            this.store.dispatch(new fromUserActions.Logout());
                            this.router.navigate(['login']);

                        }
                        return throwError(err);
                    })
                );
            });
    }
}

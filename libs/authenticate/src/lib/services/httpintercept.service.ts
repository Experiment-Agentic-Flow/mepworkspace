import { ToastService } from './toast.service';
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
    private copiedRequest: HttpRequest<any>
    private contains: boolean;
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
                //console.log('AuthorizationBearer ' + `${authState.token.accessToken}`)
                //console.log('AuthorizationBearer ' + `${authState.accessToken}`)
                const headerKey = '';
                const headerValue = ''; 
                // dev note..if logic here so we don't fail on login page where we don't yet have the accessToken
                if (!authState.authenticated) {
                    this.copiedRequest = request.clone({
                        setHeaders: {
                            headerKey: headerValue
                        },
                    });
                }
                else if (authState.authenticated) { 
                    this.copiedRequest = request.clone({
                        setHeaders: {
                            'Authorization': 'Bearer ' + `${authState.token.accessToken}`
                        },
                    });
                }

                return next.handle(this.copiedRequest).pipe(
                    catchError(err => {
                        if (err instanceof HttpErrorResponse && err.status === 0) {
                            console.log('Check Your Internet Connection And Try again Later');
                            this.toastService.error('error status 0: ' + err.status);
                        } else if (err instanceof HttpErrorResponse && err.status === 401) {
                            // this.auth.logout();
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

import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
  HttpHeaders,
  HttpClient,
} from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { AuthState, CredentialService, SessionToken, SetToken } from '@hcworkspace/ecui/twine-persist';
import { Store } from '@ngrx/store';
import { CustomerLoaded } from '@hcworkspace/ecui/twine-persist';
import { LicenseService } from 'libs/ecui/meplicense/src/lib/services/license.service';

@Injectable({
  providedIn: 'root',
})
export class TwineHttpInterceptService implements HttpInterceptor {
  private token = 'secrettoken';
  private refreshTokenInProgress = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  public licenseActivated: Boolean = false;
  constructor(
    private router: Router,
    protected http: HttpClient,
    private readonly credentialsService: CredentialService,
    private store: Store<{ auth: AuthState }>,
    private licenseService: LicenseService
  ) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let finalRequest = request;

    finalRequest = request.clone({
      setHeaders: {
        'X-Application': 'EstimationConstruct',
      },
    });

    return next.handle(finalRequest).pipe(
      catchError((err) => {
        // TODO: Delete when done
        let errorMessage = '';
        if (err.error instanceof ErrorEvent) {
          // client-side error
          errorMessage = `Error: ${err.error.message}`;
        } else {
          // server-side error
          errorMessage = `Error Code: ${err.status}\nMessage: ${err.message}`;
        }
        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.router.navigate(['AccessForbidden']);
          return throwError(err);
        } else if (err instanceof HttpErrorResponse && err.status === 404) {
          if (err.url.includes(this.credentialsService.licenseURI)) this.router.navigate(['/error']);
          else this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } }); // to redirect to selected features Home Page
          return throwError(err);
        } else if (err instanceof HttpErrorResponse && err.status === 0 && err.statusText === "Unknown Error") {//to capture 504 gateway timeout error
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isTimeOut: true } }); // to redirect to selected features Home Page
          return throwError(err);
        } else if (
          err instanceof HttpErrorResponse &&
          err.error &&
          err.status !== 0 &&
          err.error.includes('USER_NOT_IN_PROJECT')
        ) {
          // to check user project access. If forbidden status code(403) handled in backend project service end then this needs to be revisited.
          this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isAccessDenied: true } }); // to redirect to selected features Home Page
        } else if (
          err instanceof HttpErrorResponse &&
          err.status === 400 &&
          err.error &&
          err.error.includes('Customer claim is missing')
        ) {
          this.router.navigate(['AccessForbidden']);
        } else {
          return throwError(err);
        }
      })
    );
  }

  private refreshAccessToken(): Observable<any> {
    let accessToken = JSON.parse(localStorage.getItem('auth')).token.accessToken; //get access token from storage
    return this.http
      .post(this.credentialsService.refreshAuthenticationURI + accessToken, {
        // to fetch refresh token
        headers: new HttpHeaders().set('authorization', accessToken),
        observe: 'response',
      })
      .pipe(map((refreshResponse) => {
        let refreshToken = refreshResponse;
        //add token to storage
        if (refreshToken !== null) {
          this.store.dispatch(new SetToken(refreshToken as SessionToken)); // method for adding token to local storage
          this.token = JSON.parse(localStorage.getItem('auth')).token.accessToken;
          return this.token; //return the new authorization token
        }
      }));
  }

  private addAuthenticationToken(request: HttpRequest<any>): HttpRequest<any> {
    // If we do not have a token yet then we should not set the header.
    // Here we could first retrieve the token from where we store it.
    if (!this.token) {
      return request;
    }
    // If you are calling an outside domain then do not add the token.
    // if (!request.url.match(/www.mydomain.com\//)) {
    //   return request;
    // }
    return request.clone({
      setHeaders: {
        authorization: this.token,
      },
    });
  }

  public licenseActivation(): Observable<any> {
    //To fetch customer and activate license
    return this.licenseService
      .getCustomer()
      .pipe(
        map((data) => {
          this.store.dispatch(new CustomerLoaded(data));
          setTimeout(() => {
            if (JSON.parse(localStorage.getItem('license')).activationComplete) {
              this.licenseActivated = true;
              this.refreshTokenSubject.next(this.token);
              return this.licenseActivated;
            }
          }, 5000); // after retry attempts time out will be modified
        }));
  }
}

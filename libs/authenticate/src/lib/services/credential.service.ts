import { Product } from './../model/credentials.model';
import { ToastService } from '@hcworkspace/toast'
import { Injectable, Inject } from '@angular/core';
import { Observable, throwError, Subscription } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { SessionToken } from '../+state/user.reducer';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';
import * as fromUserActions from '../+state/user.actions';
import { map, filter, switchMap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CredentialService {

  honeycombSKU: string;
  subscriptionAuthService: Subscription;
  tpassVars: TpassVars[] = [{
    'Value': `${this.env.tpassUrl}`,
    'Name': 'tpassUrl'
  }, {
    'Value': `${this.env.redirectUrl}`,
    'Name': 'redirectUrl'
  }, {
    'Value': `${this.env.clientIdQ}`,
    'Name': 'clientIdQ'
  }, {
    'Value': `${this.env.consumerKey}`,
    'Name': 'consumerKey'
  }, {
    'Value': `${this.env.consumerSecret}`,
    'Name': 'consumerSecret'
  }];

  entitlementVars: EntitlementVars[] = [{
    'Value': `${this.env.honeycombProductSKU}`,
    'Name': 'honeycombProductSKU'
  }
  ];
  constructor(private http: HttpClient,
    private toastService: ToastService,
    private router: Router,
    private store: Store<fromApp.AppState>,
    @Inject('env') private env) {
  }




  //TODO: put in environment file
  private acccessUri = `${this.env.authenicationURI}`;
  public loginAuthViaTpass(code: string, product: Product): any {
    return this.http.post<SessionToken>(this.acccessUri + '/authentication/' + code, product,
      { headers: new HttpHeaders }).pipe(map(response => {

        this.toastService.success('User is Authenticated');
        return response;
      })).pipe(
        catchError(err => {
          this.toastService.error('User is not Authenticated');
          console.log('headers error:' + err);
          return throwError(err);
        }));
  }

  public isSessionValid(authToken: string): Observable<SessionToken> {
    return this.http.get<SessionToken>(this.acccessUri + '/authentication/valid/token/' + authToken);
  }

  // placeholder for requesting a license when license server is done.
  // todo verify parameters
  private requestLicense(tenant: string, userId: string, licenseKey: string) {
    //for now just return
    return 'license';

    //uncomment
    // const body = {
    //     tenant: tenant,
    //     userId: userId,
    //     licenseKey: licenseKey
    // };

    // return this.http.post(
    //     //replace with real url
    //     this.licenseUri + "/license", body, 
    //     { headers: new HttpHeaders() }).catch(e => Observable.of({ failure: e }));;
  }

  public logout() {

    this.store.dispatch(new fromUserActions.Logout());
    //this.toastService.success('User is Logged Out');

  }

  getTpassList() {
    return this.tpassVars;
  }

  getLicenseList() {
    return this.entitlementVars;
  }

}


export class TpassVars {
  Name: string;
  Value: string;
}

export class EntitlementVars {
  Name: string;
  Value: string;
}


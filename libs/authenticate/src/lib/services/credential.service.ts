import { CredentialConfig } from '@hcworkspace/authenticate';
import { Product } from './../model/credentials.model';
import { ToastService } from '@hcworkspace/toast'
import { Injectable, Inject } from '@angular/core';
import { Observable, throwError, Subscription } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SessionToken } from '../+state/user.reducer';
import { Store } from '@ngrx/store';
import * as fromApp from '../store/app.reducer';
import * as fromUserActions from '../+state/user.actions';
import { map, catchError } from 'rxjs/operators';
import { CredentialConfigService } from '../config/services/credential-config.service';

@Injectable()
export class CredentialService {
  public tpassUrl = this.env.tpassUrl;
  public redirectUrl = this.env.redirectUrl;
  public clientIdQ = this.env.clientIdQ;
  public consumerKey = this.env.consumerKey;
  public consumerSecret = this.env.consumerSecret;
  public honeycombProductSKU = this.env.honeycombProductSKU;

  constructor(
    @Inject(CredentialConfigService) private env: CredentialConfig,
    private http: HttpClient,
    private toastService: ToastService,
    private store: Store<fromApp.AppState> ) {
  }

  public loginAuthViaTpass(code: string, product: Product): any {
    return this.http.post<SessionToken>(this.env.authenicationURI + '/authentication/' + code, product,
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
    return this.http.get<SessionToken>(this.env.authenicationURI + '/authentication/valid/token/' + authToken);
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

  // getTpassList() {
  //   return this.tpassVars;
  // }

  // getLicenseList() {
  //   return this.entitlementVars;
  // }

}


export class TpassVars {
  Name: string;
  Value: string;
}

export class EntitlementVars {
  Name: string;
  Value: string;
}


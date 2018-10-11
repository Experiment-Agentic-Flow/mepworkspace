import { CredentialConfig } from '@hcworkspace/authenticate';
import { ToastService } from '@hcworkspace/toast'
import { Injectable, Inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { map, catchError } from 'rxjs/operators';
import { CredentialConfigService } from '../config/services/credential-config.service';
import { SessionToken } from '../model/sessionToken.model';
import { AuthState } from '../+ngstate/reducers/auth.reducer';
import { Logout } from '../+ngstate/actions/actions';

@Injectable()
export class CredentialService {
  public tpassUrl: string;
  public redirectUrl: string;
  public clientIdQ: string;
  public consumerKey: string;
  public honeycombProductSKU: string;
  public productId: string;

  constructor(
    @Inject(CredentialConfigService) private env: CredentialConfig,
    private http: HttpClient,
    private toastService: ToastService,
    private store: Store<{auth: AuthState} >) {

      this.tpassUrl = env.tpassUrl;
      this.redirectUrl = env.redirectUrl;
      this.clientIdQ = env.clientIdQ;
      this.consumerKey = env.consumerKey;
      this.honeycombProductSKU = env.honeycombProductSKU;
      this.productId = env.productId;
  }

  public loginAuthViaTpass(code: string, product: string): any {
    return this.http.post<SessionToken>(this.env.authenicationURI + '/authentication/' + code + '/' + product,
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

  // public loginAuthViaTpass(code: string, product: Product): any {
  //   return this.http.post<SessionToken>(this.env.authenicationURI + '/authentication/' + code, product,
  //     { headers: new HttpHeaders }).pipe(map(response => {

  //       this.toastService.success('User is Authenticated');
  //       return response;
  //     })).pipe(
  //       catchError(err => {
  //         this.toastService.error('User is not Authenticated');
  //         console.log('headers error:' + err);
  //         return throwError(err);
  //       }));
  // }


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

    this.store.dispatch(new Logout());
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


import { Injectable, Inject } from '@angular/core';
import { Observable, throwError, of } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { SessionToken } from '../model/sessionToken.model';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { PersistConfig } from '../../config/models/PersistConfig';
import { LogsFacade } from '@hcworkspace/logger';
import { Logout } from '../../+state/authenticate/actions/actions';

@Injectable({
  providedIn: 'root'
})

export class CredentialService {
  public tpassUrl: string;
  public redirectUrl: string;
  public clientIdQ: string;
  public consumerKey: string;
  public productId: string;
  public logoutUrl: string;

  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private http: HttpClient,
    private logsFacade: LogsFacade ) {

      this.tpassUrl = env.tpassUrl;
      this.redirectUrl = env.redirectUrl;
      this.clientIdQ = env.clientIdQ;
      this.consumerKey = env.consumerKey;
      this.productId = env.productId;
      this.logoutUrl = env.logoutUrl;
  }

  public loginAuthViaTpass(code: string, product: string): any {
    return this.http.post<SessionToken>(this.env.authenticationURI + '/authentication/' + code + '/' + product,
      { headers: new HttpHeaders }).pipe(map(response => {

        this.logsFacade.saveLog('User is Authenticated', 'success');
        return response;
      })).pipe(
        catchError(err => {
          this.logsFacade.saveLog('User is not Authenticated', 'error');
          console.log('headers error:' + err);
          return throwError(err);
        }));
  }

  public isSessionValid(authToken: string): Observable<SessionToken> {
    return this.http.get<SessionToken>(this.env.authenticationURI + '/authentication/valid/token/' + authToken);
  }

  public logout(uuid: string): Observable<boolean> {
    return this.http.delete<boolean>(this.env.authenticationURI + '/authentication/' + uuid).pipe(
      catchError(this.handleError('logout'))
    );
  }

  private handleError(operation = 'operation') {
    return (error: any) =>  {
      return of(true);
    };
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


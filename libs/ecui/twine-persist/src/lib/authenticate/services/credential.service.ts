import { Injectable, Inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { SessionToken } from '../../models/sessionToken.model';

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
  public licenseURI: string;
  public logoutRedirectUrl: string;
  public refreshAuthenticationURI: string;
  public setIdleTimeoutMinutes :number;
  constructor(
    @Inject(TwinePersistConfigService) private env: TwinePersistConfig,
    private http: HttpClient ) {

      this.tpassUrl = env.tpassUrl;
      this.redirectUrl = env.redirectUrl;
      this.clientIdQ = env.clientIdQ;
      this.consumerKey = env.consumerKey;
      this.productId = env.productId;
      this.logoutUrl = env.logoutUrl;
      this.logoutRedirectUrl = env.logoutRedirectUrl;
      this.refreshAuthenticationURI = env.refreshAuthenticationURI;
      this.setIdleTimeoutMinutes = env.setIdleTimeoutMinutes;
      this.licenseURI = env.licenseURI;
  }

  public loginAuthViaTpass(code: string, product: string): any {
    return this.http.post<SessionToken>(this.env.authenticationURI + '/authentication/' + code + '/' + product,
      { headers: new HttpHeaders }).pipe(map(response => {

        return response;
      })).pipe(
        catchError(err => {
          console.log('headers error:' + err);
          return throwError(err);
        }));
  }

  public isSessionValid(authToken: string): Observable<SessionToken> {
    return this.http.get<SessionToken>(this.env.authenticationURI + '/authentication/valid/token/' + authToken);
  }

  public logout(uuid: string): Observable<boolean> {
    return this.http.delete<boolean>(this.env.authenticationURI + '/authentication/' + uuid);
  }
}





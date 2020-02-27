import { Injectable, Inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { PersistConfig } from '../../config/models/PersistConfig';
import { LogsFacade } from '@hcworkspace/logger';
import { SessionToken } from '@hcworkspace/data-models/estimate-models';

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
    return this.http.delete<boolean>(this.env.authenticationURI + '/authentication/' + uuid);
  }
}





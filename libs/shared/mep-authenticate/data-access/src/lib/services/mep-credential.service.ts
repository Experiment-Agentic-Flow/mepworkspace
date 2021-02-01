import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';
import { SessionToken } from '../models/session-token.model';

@Injectable({
  providedIn: 'root',
})
export class MepCredentialService {
  public tpassUrl: string;
  public redirectUrl: string;
  public clientIdQ: string;
  public consumerKey: string;
  public productId: string;
  public logoutUrl: string;

  constructor(
    @Inject(MepAuthenticateDataAccessConfig) private env: MepAuthenticateDataAccessConfig,
    private http: HttpClient
  ) {
    this.tpassUrl = env.tpassUrl;
    this.redirectUrl = env.redirectUrl;
    this.clientIdQ = env.clientIdQ;
    this.consumerKey = env.consumerKey;
    this.productId = env.productId;
    this.logoutUrl = env.logoutUrl;
  }

  public loginAuthViaTpass(code: string, product: string): Observable<SessionToken> {
    return this.http
      .post<SessionToken>(this.env.authenticationURI + '/authentication/' + code + '/' + product, {
        headers: new HttpHeaders(),
      })
      .pipe(
        catchError((err) => {
          return of(null);
        })
      );
  }

  public isSessionValid(): Observable<SessionToken> {
    const targetUrl = this.env.authenticationURI.replace('authentications', 'authorizations');

    return this.http.get<SessionToken>(targetUrl + '/session').pipe(
      catchError((err) => {
        return of(null);
      })
    );
  }

  public logout(uuid: string): Observable<boolean> {
    return this.http
      .delete<boolean>(this.env.authenticationURI + '/authentication/' + uuid)
      .pipe(catchError(this.handleError()));
  }

  private handleError() {
    return () => {
      return of(true);
    };
  }
}

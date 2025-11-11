import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';
import { Router } from '@angular/router';
import { AUTHORIZATION_BASE_URI, AUTHENTICATION_BASE_URI } from '@hcworkspace/shared/platform/mep-authenticate/tokens';

@Injectable({
  providedIn: 'root',
})
export class MepCredentialService {
  public tpaasUrl: string;
  public redirectUrl: string;
  public clientIdQ: string;
  public consumerKey: string;
  public productId: string;
  public logoutUrl: string;

  constructor(
    protected router: Router,
    @Inject(MepAuthenticateDataAccessConfig) private env: MepAuthenticateDataAccessConfig,
    @Inject(AUTHORIZATION_BASE_URI) private authorizationBaseURI,
    @Inject(AUTHENTICATION_BASE_URI) private authenticationBaseURI,
    private http: HttpClient
  ) {
    this.tpaasUrl = env.tpaasUrl;
    this.redirectUrl = env.redirectUrl;
    this.clientIdQ = env.clientIdQ;
    this.consumerKey = env.consumerKey;
    this.productId = env.productId;
    this.logoutUrl = env.logoutUrl;
  }

  public loginAuthViaTpaas(code: string, product: string): Observable<SessionToken> {
    console.log('🔐 Attempting authentication with code:', code, 'product:', product);
    console.log('🔗 Authentication URL:', this.authenticationBaseURI + '/v3/authentication/' + code + '/' + product);
    return this.http
      .post<SessionToken>(this.authenticationBaseURI + '/v3/authentication/' + code + '/' + product, null, {
        headers: new HttpHeaders(),
      })
      .pipe(
        catchError((err) => {
          console.error('❌ Authentication API Error:', err);
          console.error('❌ Error status:', err.status);
          console.error('❌ Error message:', err.message);
          console.error('❌ Error body:', err.error);
          this.showApiError(err);
          return of(null);
        })
      );
  }

  public getSession(accessToken: string): Observable<SessionResponse> {
    return this.http
      .get<SessionResponse>(`${this.authorizationBaseURI}/session`, {
        headers: new HttpHeaders().set('Authorization', `Bearer ${accessToken}`),
      })
      .pipe(catchError(() => of(null)));
  }

  public deleteSession(accessToken: string) {
    return this.http
      .delete(`${this.authorizationBaseURI}/session/${accessToken}`);      
  }

  /**
   * Updates the session for the new access token with the claims found for the old access token.
   */
  public refreshAuthorizationSession(newToken: string, oldToken: string) {
    return this.http
      .post<SessionResponse>(`${this.authorizationBaseURI}/session/refresh/${oldToken}`, null, {
        headers: new HttpHeaders().set('Authorization', `Bearer ${newToken}`).set('content-type', 'application/json'),
      })
      .pipe(catchError(() => of(null)));
  }

  public isSessionValid(): Observable<SessionToken> {
    return this.http.get<SessionToken>(this.authorizationBaseURI + '/session').pipe(
      catchError((err) => {
        return of(null);
      })
    );
  }

  public logout(uuid: string): Observable<boolean> {
    return this.http
      .delete<boolean>(this.authenticationBaseURI + '/v3/authentication/' + uuid)
      .pipe(catchError(this.handleError()));
  }

  public refreshToken(token: string): Observable<SessionToken> {
    return this.http.post<SessionToken>(`${this.authenticationBaseURI}/v3/authentication/refresh/${token}`, null);
  }

  private handleError() {
    return () => {
      return of(true);
    };
  }

  private showApiError(error: any): void {
    this.router.navigate(['apiError']);
  }
}

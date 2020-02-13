import { Injectable, Inject } from '@angular/core';
import { MepAuthConfigService } from '../config/MepAuthConfigService';
import { MepAuthConfig } from '../config/MepAuthConfig';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { throwError, Observable, of } from 'rxjs';
import { SessionToken } from '../models/sessionToken.model';

@Injectable({
  providedIn: 'root'
})
export class MepCredentialService {

  public tpassUrl: string;
  public redirectUrl: string;
  public clientIdQ: string;
  public consumerKey: string;
  public productId: string;
  public logoutUrl: string;


  constructor(
    @Inject(MepAuthConfigService) private env: MepAuthConfig,
    private http: HttpClient
  ) {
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
        return response;
      })).pipe(
        catchError(err => {
          return throwError(err);
        }));
  }

  public isSessionValid(authToken: string): Observable<SessionToken> {

    var targetUrl = this.env.authenticationURI.replace('authentications', 'authorizations');


    return this.http.get<SessionToken>(targetUrl + '/session').pipe(
      catchError(err => {
        return of(null);
      })
    );


    // return this.http.get<SessionToken>(this.env.authenticationURI + '/authentication/valid/token/' + authToken).pipe(
    //   catchError(err => {
    //     return of(null);
    //   })
    // );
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


}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Observable, Subscription, lastValueFrom } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../src/environments/environment';
import { StorageService } from './storage.service';
import { AuthExchangeResponseModel } from '../models/auth-exchange-response-model.model';

@Injectable({
  providedIn: 'root'
})
export class IdentityService {

  constructor(
    public http: HttpClient,
    public router: Router,
    public storageService: StorageService,
  ) { }

// function to navigate to TID login and set the redirect url to the final route
public navigateToTIDLogin(finalRoute: string) {
  this.storageService.setRedirectUrl(finalRoute);
  console.log('navigating to TID login');
  this.navigate(`${environment.tidUrl}/oauth/authorize?response_type=code&client_id=${environment.clientId}&redirect_uri=${location.origin + '/login'}&scope=openid ${environment.tidAppName}`);
}


public navigate(url: string) {
  window.location.href = url;
}


// function to exchange the auth code for an access token and id token
public exchangeAuthCode(authCode: string): Observable<AuthExchangeResponseModel> {
  // post the authCode gotten from the query params to the authentication url so we get the access token
  let postURL = `${environment.authenticationUrl}/authentications/v3/Authentication/${authCode}/${environment.productId}`;
  console.log('postURL', postURL);
  return this.http.post<AuthExchangeResponseModel>(
    `${environment.authenticationUrl}/authentications/v3/Authentication/${authCode}/${environment.productId}`, {}
  ).pipe();
}


// function to set the user's value based on the auth exchange response
// this is used to display the user's name, set permissions, and other things
public async setUser(response: AuthExchangeResponseModel) {
  console.log('setting user name to', response.name);
  this.storageService.setCustomerName(response.name);
}

}

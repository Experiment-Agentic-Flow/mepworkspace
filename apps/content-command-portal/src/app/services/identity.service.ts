import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Observable, Subscription, lastValueFrom } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../src/environments/environment';
import { StorageService } from './storage.service';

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
  console.log('setting redirect url to', finalRoute);
  this.storageService.setRedirectUrl(finalRoute);
  console.log('navigating to TID login');
  this.navigate(`${environment.tidUrl}/oauth/authorize?response_type=code&client_id=${environment.clientId}&redirect_uri=${location.origin + '/login'}&scope=openid ${environment.tidAppName}`);
}

public navigate(url: string) {
  window.location.href = url;
}

}

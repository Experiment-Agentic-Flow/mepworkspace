import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/analytics-portal/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdsService {

  constructor(public http: HttpClient) { }

  public getAds() {
    return this.http.get(`${environment.notificationServiceUrl}Ads`);
  }
}

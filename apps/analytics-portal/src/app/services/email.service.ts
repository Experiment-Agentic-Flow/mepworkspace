import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { environment } from 'apps/analytics-portal/src/environments/environment';
import { CreateAlertViewModel } from '../models/create-alert-view-model';

@Injectable({
  providedIn: 'root'
})
export class EmailService {

  constructor(public http: HttpClient) { }


  public sendInternalEmails(pageName: string) {
    return this.http.post(`${environment.notificationServiceUrl}Internal/RequestPremium/${pageName}`, null);
  }
}

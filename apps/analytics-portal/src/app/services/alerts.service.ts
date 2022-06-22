import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AlertMonitor } from 'apps/analytics-portal/src/app/models/alert-monitor';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { environment } from 'apps/analytics-portal/src/environments/environment';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AlertsService {

  constructor(public http: HttpClient) { }

  public getAlerts() {
    return this.http.get(`${environment.notificationServiceUrl}/Alerts/AlertDefinitions}`);
  }
}

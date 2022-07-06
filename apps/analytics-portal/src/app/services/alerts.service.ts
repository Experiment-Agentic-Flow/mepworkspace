import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/analytics-portal/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AlertsService {

  constructor(public http: HttpClient) { }

  public getAlerts() {
    return this.http.get(`${environment.notificationServiceUrl}Alerts/AlertDefinitions`);
  }

  public deleteAlert(alertId: string) {
    return this.http.delete(`${environment.notificationServiceUrl}Alerts/AlertDefinitions/${alertId}`);
  }
}

import { Injectable } from '@angular/core';
import { AlertMonitor } from 'apps/analytics-portal/src/app/models/alert-monitor';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AlertsService {

  constructor() { }

  public getAlerts() {
    const alertViewModel2 = new AlertViewModel();
    const alertViewModel1 = new AlertViewModel();
    alertViewModel2.name = "abraasdfasdfasdfasdfsadfsdafasdfasdfasdfasdfasdfasdfasdfasdfasdfasdfasdfasdfsda sdadsfsdafasdfasd asdfasd";
    alertViewModel1.name = "acbra";

    return new BehaviorSubject([alertViewModel1, alertViewModel2]);
  }
}

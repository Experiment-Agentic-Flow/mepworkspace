
import { Injectable } from '@angular/core';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { BehaviorSubject } from 'rxjs';
import { AlertMonitor } from '../models/alert-monitor';
import { AlertTrigger } from '../models/alert-trigger';

@Injectable({
  providedIn: 'root'
})
export class AlertsService {

  constructor() { }

  public getAlerts() {
    let alertViewModel2 = new AlertViewModel();
    let alertViewModel1 = new AlertViewModel();
    alertViewModel1 =  {
      alertDefinitionId: 'alert1',
      name: 'abra',
      trigger: AlertTrigger.count,
      count: 10,
      monitor: AlertMonitor.adClick,
      ads: ['anad'],
      notificationEndDate: '2025/05/17',
      dataStartDate: '2020/2/03',
      dataEndDate: '2022/04/15',
      isNotifiedByEmail: true
    };
    alertViewModel2 = {
      alertDefinitionId: 'alert12',
      name: 'acrbra',
      trigger: AlertTrigger.daily,
      count: null,
      monitor: AlertMonitor.adImpressions,
      ads: ['anad','anotherad'],
      notificationEndDate: '2025/06/17',
      dataStartDate: '2020/01/03',
      dataEndDate: '2022/04/17',
      isNotifiedByEmail: true
    };

    return new BehaviorSubject([alertViewModel1, alertViewModel2]);
  }
}

import { Injectable } from '@angular/core';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AlertsService {

  constructor() { }

  public getAlerts() {
    return new BehaviorSubject([new AlertViewModel()]);
  }
}

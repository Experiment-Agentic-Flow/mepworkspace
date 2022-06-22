import { Component, ElementRef, HostBinding, OnDestroy, OnInit, Pipe, PipeTransform, ViewChild } from '@angular/core';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { AlertsService } from 'apps/analytics-portal/src/app/services/alerts.service';
import { LifeCycleService } from 'apps/analytics-portal/src/app/services/life-cycle.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-alerts',
  templateUrl: './alerts.component.html',
  styleUrls: ['./alerts.component.scss']
})
export class AlertsComponent implements OnInit, OnDestroy {

  @ViewChild('iframe') iframe: ElementRef;
  @HostBinding('class') class = 'modus-content-rows';

  public items: Observable<AlertViewModel[]> = null;
  public selectedItem: AlertViewModel = null;
  public hasItems = false;
  public isCreating = false;
  public subscriptions: Subscription[] = [];

  constructor(public stateService: StateService, public alertsService: AlertsService, public lifeCycleService: LifeCycleService) { }

  ngOnInit(): void {
    this.subscriptions.push(this.alertsService.getAlerts().subscribe((alerts: AlertViewModel[]) => {
      this.stateService.setAlerts(alerts);
    }));
    this.items = this.stateService.alerts$;
    this.items.subscribe((items) => this.hasItems = items.length > 0);
  }

  ngOnDestroy(): void {
    this.lifeCycleService.unsubscribeSubscriptions(this.subscriptions);
  }

  public openNotification(item: AlertViewModel){
    this.selectedItem = item;
  }

  public deleteAlert() {
    this.selectedItem = null;
  }

  public editAlert() {
    this.isCreating = true;
  }

  initiateCreationProcess(){
    this.isCreating = true;
    this.selectedItem = new AlertViewModel();
  }
}

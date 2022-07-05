import { Component, ElementRef, HostBinding, OnDestroy, OnInit, Pipe, PipeTransform, ViewChild } from '@angular/core';
import { AlertTrigger } from 'apps/analytics-portal/src/app/models/alert-trigger';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { ResponseModel } from 'apps/analytics-portal/src/app/models/response-model';
import { AlertsService } from 'apps/analytics-portal/src/app/services/alerts.service';
import { LifeCycleService } from 'apps/analytics-portal/src/app/services/life-cycle.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { Observable, Subscription } from 'rxjs';
import { ToastService } from '../services/toast.service';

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

  constructor(public stateService: StateService, public alertsService: AlertsService, public lifeCycleService: LifeCycleService,
     public toastService: ToastService) { }

  public get showSelectedItem(): boolean {
    return this.selectedItem !== null;
  }

  ngOnInit(): void {
    this.subscriptions.push(this.alertsService.getAlerts().subscribe((response: ResponseModel<AlertViewModel[]>) => {
      const alerts = response.data;
      this.stateService.setAlerts(alerts? alerts: []);
    }));
    this.items = this.stateService.alerts$;
    this.items.subscribe((items) => this.hasItems = items.length > 0);
  }

  ngOnDestroy(): void {
    this.lifeCycleService.unsubscribeSubscriptions(this.subscriptions);
  }

  public openNotification(item: AlertViewModel){
    this.selectedItem = item;
    this.isCreating = false;
  }

  public deleteAlert() {
    this.stateService.deleteAlert(this.selectedItem);
    this.subscriptions.push(this.alertsService.deleteAlert(this.selectedItem.alertDefinitionId).subscribe(() => {
      this.toastService.success('Alert deleted.');
    }));
    this.selectedItem = null;
  }

  public editAlert() {
    this.isCreating = true;
  }

  public closeAlert() {
    this.selectedItem = null;
  }

  initiateCreationProcess(){
    this.isCreating = true;
    this.selectedItem = new AlertViewModel();
  }

  disableEditorComponent(alert: AlertViewModel){
    this.isCreating = false;
    this.selectedItem = alert;
    if (alert !== null){
      console.log('alert is not null');
      console.log(alert);
      this.toastService.success('Alert successfully created!');
    }
  }
}

import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { CommodityViewModel } from 'apps/analytics-portal/src/app/models/commodity-view-model';
import { CompanyViewModel } from 'apps/analytics-portal/src/app/models/company-view-model';
import moment from 'moment';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AlertMonitor } from '../../../models/alert-monitor';
import { AlertTrigger } from '../../../models/alert-trigger';
import { AlertViewModel } from '../../../models/alert-view-model';
import { EmbedReportViewModel } from '../../../models/embed-report-view-model';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { LogService } from '../../../services/log.service';
import { ModalService, ModalSize } from '../../../services/modal.service';
import { ReportsService } from '../../../services/reports.service';
import { StateService } from '../../../services/state.service';
import { ConfirmDeleteComponent } from './confirm-delete/confirm-delete.component';

@Component({
  selector: 'app-alerts-report',
  templateUrl: './alerts-report.component.html',
  styleUrls: ['./alerts-report.component.scss']
})
export class AlertsReportComponent implements OnInit, OnDestroy, AfterViewInit, OnChanges {
  @Input() alert: AlertViewModel = null;
  @Output() deleteEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() editEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() closeEvent: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('report', { read: ElementRef }) report: ElementRef;

  public bsModalRef: BsModalRef;
  public subscriptions: Subscription[] = [];
  public companies: CompanyViewModel[];
  public catalogKeys: string[];
  private expirationTimers: any[] = [];

  constructor(public modalService: ModalService,
    public reportService: ReportsService,
    public stateService: StateService,
    public logService: LogService ) { }

  public get triggerType(): string {
    if(this.alert.trigger === AlertTrigger.Daily ||
       this.alert.trigger === AlertTrigger.Monthly ||
       this.alert.trigger === AlertTrigger.Weekly){
      return 'frequency';
    }
    else if(this.alert.trigger === AlertTrigger.Count){
      return 'count';
    }
    else{
      return null;
    }
  }

  public get trigger(): string {
    if(this.alert.trigger === AlertTrigger.Count) {
      let counter = this.monitor;
      counter = counter.substring(counter.indexOf(' '));
      return this.alert.count + counter;
    }
    else if(this.alert.trigger === AlertTrigger.Daily){
      return 'Daily';
    }
    else if(this.alert.trigger === AlertTrigger.Weekly){
      return 'Weekly';
    }
    else if(this.alert.trigger === AlertTrigger.Monthly){
      return 'Monthly';
    }
    else{
      return null;
    }
  }

  public get monitor(): string {
    switch(this.alert.monitor){
      case AlertMonitor.AdClick:
        return 'Ad Clicks';
      case AlertMonitor.AdImpressions:
        return 'Ad Impressions';
      case AlertMonitor.ItemSearches:
        return 'Item Searches';
      case AlertMonitor.ModelDownloads:
        return 'Model Downloads';
      case AlertMonitor.ProductDownloads:
        return 'Product Downloads';
      default:
        return null;
    }
  }

  public get dataFilter(): string {
    if(this.alert.ads.length > 1){
      return 'Multiple Ads Selected';
    }
    else if(this.alert.ads.length === 0){
      return 'No Ads Selected';
    }
    else{
      return 'Single Ad Selected';
    }
  }

  public get reportLink(): string {
    if(this.alert.monitor === AlertMonitor.AdClick ||
      this.alert.monitor === AlertMonitor.AdImpressions){
        return '/reports/ads';
    }
    else {
      return '/reports';
    }
  }

  public isAdType(monitor: AlertMonitor): boolean {
    return monitor === AlertMonitor.AdClick || monitor === AlertMonitor.AdImpressions;
  }

  public isSearchType(monitor: AlertMonitor): boolean {
    return monitor === AlertMonitor.ItemSearches;
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void{
    this.initReportsExternal();
  }
  ngOnDestroy(): void {
    this.expirationTimers.forEach(e => clearInterval(e));
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  ngOnChanges(changes: SimpleChanges): void {
    this.companies = this.alert.searchFilters.companies;
    this.catalogKeys = [];
    for(let i = 0; i < this.alert.searchFilters.commodities.length; i++) {
      this.catalogKeys = [...this.catalogKeys, ...this.alert.searchFilters.commodities[i].catalogKeys];
    }
    this.expirationTimers.forEach(e => clearInterval(e));
     if(!changes.alert.firstChange){
      this.reportService.resetHtmlElement(this.report.nativeElement);
     }
    this.initReportsExternal();
  }

  public formatDate(inputDate: string){
    const date = moment(inputDate).utcOffset(0);
    const local = date.local();
    return local.format('MM/DD/yyyy');
  }

  public initReportsExternal(): void {
    const alertId = this.alert.alertDefinitionId;

    this.subscriptions.push(
      this.reportService.getAlertEmbedReport(alertId).subscribe((x: EmbedReportViewModel) => {
        this.embedReport(x, this.report.nativeElement);
      }));
  }

  public embedReport(embedReport: EmbedReportViewModel, nativeElement: any): void {
    const config = this.reportService.getIEmbedConfigurationBase(embedReport);
    const report = this.reportService.embedPowerBiReport(nativeElement, config);
    report.on('loaded', event => {
      this.setTokenExpirationListener(embedReport.embedToken, nativeElement);
    } );
  }

  public setTokenExpirationListener(token: EmbedTokenViewModel, element: any, minutesToRefresh = -1){
    const currentTime = Date.now();
    const expiration = Date.parse(token.expiration);
    const safetyInterval = minutesToRefresh * 60 * 1000;
    const timeout = expiration - currentTime - safetyInterval;

    if(timeout <= 0){
      this.initReportsExternal();
    }
    else {
      this.logService.writeLine('Report Embed Token will be updated in ' + timeout + ' milliseconds.');
      this.expirationTimers.push(
        setTimeout(() => {
          const alertId = this.alert.alertDefinitionId;
          this.subscriptions.push(
            this.reportService.getAlertEmbedReport(alertId).subscribe((x: EmbedReportViewModel) => {
              this.reportService.resetEmbedToken(element, x);
              this.setTokenExpirationListener(x.embedToken, element);
            }));
          this.logService.writeLine('Token reset');
        }, timeout)
      );
    }
  }

  public deleteAlert(){
    this.bsModalRef = this.modalService.show(ConfirmDeleteComponent, ModalSize.medium);
    this.bsModalRef.content.alertName = this.alert.name;

    this.subscriptions.push(
    this.bsModalRef.content.closeEvent.subscribe(() => {
      this.modalService.hide(this.bsModalRef);
    })
    );
    this.subscriptions.push(
    this.bsModalRef.content.confirmEvent.subscribe(() => {
      this.deleteEvent.emit();
      this.modalService.hide(this.bsModalRef);
      this.reportService.resetHtmlElement(this.report.nativeElement);
    })
    );
  }

  public editAlert(){
    this.editEvent.emit();
  }

  public closeAlert() {
    this.closeEvent.emit();
  }

  public formatName(name: string) {
    const lowercase = name.toLowerCase();
    const nameArray = lowercase.split(' ');
    for(let i = 0; i < nameArray.length; i++) {
      const first = nameArray[i].charAt(0).toUpperCase();
      nameArray[i] = first + nameArray[i].slice(1);
    }
    return nameArray.join(' ');
  }
}

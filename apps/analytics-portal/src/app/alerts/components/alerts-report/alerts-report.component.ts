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
    this.expirationTimers.forEach(e => clearInterval(e));
     if(changes.firstChange){
      this.reportService.resetHtmlElement(this.report.nativeElement);
     }
    this.initReportsExternal();
  }

  public formatDate(inputDate: string){
    const date = new Date(inputDate);
    return date.toLocaleDateString();
  }

  public initReportsExternal(): void {
    const ids = environment.alertReportIds;
    const customerGuid = this.stateService.currentUser.customerCTidv1;

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid,
        ids.ads).subscribe((x: EmbedReportViewModel) => {
        this.embedReport(x, this.report.nativeElement, ids.ads);
      }));
  }

  public embedReport(embedReport: EmbedReportViewModel, nativeElement: any, id: string): void {
    const config = this.reportService.getIEmbedConfigurationBase(embedReport);
    const report = this.reportService.embedPowerBiReport(nativeElement, config);
    report.on('loaded', event => {
      this.setTokenExpirationListener(embedReport.embedToken, id, nativeElement);
    } );
  }

  public setTokenExpirationListener(token: EmbedTokenViewModel, reportId: string, element: any, minutesToRefresh = -1){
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
          const customerId = this.stateService.currentUser.customerCTidv1;
          this.subscriptions.push(
            this.reportService.getEmbedReport(customerId, reportId).subscribe((x: EmbedReportViewModel) => {
              this.reportService.resetEmbedToken(element, x);
              this.setTokenExpirationListener(x.embedToken, reportId, element);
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

}

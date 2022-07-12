import { AfterViewInit, Component, ElementRef, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReportsService } from '../../../services/reports.service';
import { StateService } from '../../../services/state.service';
import { EmbedReportViewModel } from '../../../models/embed-report-view-model';
import { environment } from '../../../../environments/environment';
import { Subscription } from 'rxjs';
import { CustomerRole } from '../../../models/customer-role';
import { CustomerService } from '../../../services/customer.service';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { LogService } from '../../../services/log.service';

@Component({
  selector: 'app-home-manufacturer',
  templateUrl: './home-manufacturer.component.html',
  styleUrls: ['./home-manufacturer.component.scss']
})
export class HomeManufacturerComponent implements OnInit, OnDestroy, AfterViewInit {
  @HostBinding('class') class = 'modus-content-rows';
  @ViewChild('scoreReport', { read: ElementRef }) scoreReport: ElementRef;
  @ViewChild('engagementTrendsReport', { read: ElementRef }) report2: ElementRef;
  @ViewChild('adsReport', { read: ElementRef }) adsReport: ElementRef;
  @ViewChild('searchReport', { read: ElementRef }) searchReport: ElementRef;
  @ViewChild('marketShareReport', { read: ElementRef }) marketShareReport: ElementRef;
  @ViewChild('quoteWinsReport', { read: ElementRef }) quoteWinsReport: ElementRef;
  @ViewChild('quoteLossesReport', { read: ElementRef }) quoteLossesReport: ElementRef;
  @ViewChild('downloadsReport', { read: ElementRef }) downloadsReport: ElementRef;

  public subscriptions: Subscription[] = [];
  public lockPremium = true;

  private expirationTimers: any[] = [];

  constructor(
    public reportService: ReportsService,
    public logService: LogService,
    public stateService: StateService,
    public customerService: CustomerService) { }

  public get isInternalRoleSelected(): boolean {
    return this.stateService.effectiveRole === CustomerRole.internal;
  }
  ngAfterViewInit(): void {
    if(this.stateService.currentUser.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase()){
      this.initReportsInternal();
    }
    else {
      this.initReportsExternal();
    }
  }

  ngOnInit(): void {
    this.lockPremium = !this.stateService.currentUser.customerIsPremium;
  }

  ngOnDestroy(): void {
    this.expirationTimers.forEach(e => clearInterval(e));
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  public embedReport(embedReport: EmbedReportViewModel, nativeElement: any, id: string): void {
    const config = this.reportService.getIEmbedConfigurationBase(embedReport);
    const report = this.reportService.embedPowerBiReport(nativeElement, config);
    report.on('loaded', event => {
      nativeElement.classList.add('loaded');
      this.setTokenExpirationListener(embedReport.embedToken, id, nativeElement);
    } );
  }

  public initReportsExternal(): void {
    const ids = environment.homeReportIds.manufacturer;
    const customerGuid = this.stateService.currentUser.customerCTidv1;

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.score).subscribe((x: EmbedReportViewModel) => {
        this.embedReport(x, this.scoreReport.nativeElement, ids.score);
      }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.engagementTrends)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report2.nativeElement, ids.engagementTrends);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.ads)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.adsReport.nativeElement, ids.ads);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.search)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.searchReport.nativeElement, ids.search);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.marketShare)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.marketShareReport.nativeElement, ids.marketShare);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.quoteWins)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.quoteWinsReport.nativeElement, ids.quoteWins);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.quoteLosses)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.quoteLossesReport.nativeElement, ids.quoteLosses);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.downloads)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.downloadsReport.nativeElement, ids.downloads);
        }));
  }

  public initReportsInternal(): void {
    const ids = environment.homeReportIds.manufacturer;
    const role = this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole);
    const customerId = this.isInternalRoleSelected ? '' :
      this.isChildCustomerSelected() ?
        this.stateService.effectiveChildCustomerId.toString() :
        this.stateService.effectiveParentCustomerId.toString();

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.score, role)
      .subscribe((x: EmbedReportViewModel) => {
        this.embedReport(x, this.scoreReport.nativeElement, ids.score);
      }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.engagementTrends, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report2.nativeElement, ids.engagementTrends);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.ads, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.adsReport.nativeElement, ids.ads);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.search, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.searchReport.nativeElement, ids.search);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.marketShare, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.marketShareReport.nativeElement, ids.marketShare);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.quoteWins, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.quoteWinsReport.nativeElement, ids.quoteWins);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.quoteLosses, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.quoteLossesReport.nativeElement, ids.quoteLosses);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.downloads, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.downloadsReport.nativeElement, ids.downloads);
        }));
  }

  public isChildCustomerSelected(): boolean {
    return this.stateService.effectiveChildCustomerId !== this.stateService.effectiveParentCustomerId;
  }

  public setTokenExpirationListener(token: EmbedTokenViewModel, reportId: string, element: any, minutesToRefresh = -1){
    const currentTime = Date.now();
    const expiration = Date.parse(token.expiration);
    const safetyInterval = minutesToRefresh * 60 * 1000;
    const timeout = expiration - currentTime - safetyInterval;

    if(timeout <= 0){
      if(this.stateService.currentUser.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase()){
        this.initReportsInternal();
      }
      else {
        this.initReportsExternal();
      }
    }
    else {
      this.logService.writeLine('Report Embed Token will be updated in ' + timeout + ' milliseconds.');
      this.expirationTimers.push(
        setTimeout(() => {
          if(this.stateService.currentUser.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase()){
            const role = this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole);
            const customerId = this.isInternalRoleSelected ? '' :
            this.isChildCustomerSelected() ?
              this.stateService.effectiveChildCustomerId.toString() :
              this.stateService.effectiveParentCustomerId.toString();
            this.subscriptions.push(
              this.reportService.getInternalEmbedReport(customerId, reportId, role)
              .subscribe((x: EmbedReportViewModel) => {
                this.reportService.resetEmbedToken(element, x);
                this.setTokenExpirationListener(x.embedToken, reportId, element);
              }));
          }
          else {
            const customerId = this.stateService.currentUser.customerCTidv1;
            this.subscriptions.push(
              this.reportService.getEmbedReport(customerId, reportId).subscribe((x: EmbedReportViewModel) => {
                this.reportService.resetEmbedToken(element, x);
                this.setTokenExpirationListener(x.embedToken, reportId, element);
              }));
          }
          this.logService.writeLine('Token reset');
        }, timeout)
      );
    }
  }
}

import { AfterViewInit, Component, ElementRef, HostBinding, OnInit, ViewChild } from '@angular/core';
import { ReportsService } from '../../../services/reports.service';
import { StateService } from '../../../services/state.service';
import { EmbedReportViewModel } from '../../../models/embed-report-view-model';
import { environment } from '../../../../environments/environment';
import { Subscription } from 'rxjs';
import { CustomerRole } from '../../../models/customer-role';
import { CustomerService } from '../../../services/customer.service';

@Component({
  selector: 'app-home-manufacturer',
  templateUrl: './home-manufacturer.component.html',
  styleUrls: ['./home-manufacturer.component.scss']
})
export class HomeManufacturerComponent implements OnInit, AfterViewInit {
  @HostBinding('class') class = 'modus-content-rows';
  @ViewChild('report1', { read: ElementRef }) report1: ElementRef;
  @ViewChild('report2', { read: ElementRef }) report2: ElementRef;
  @ViewChild('report3', { read: ElementRef }) report3: ElementRef;
  @ViewChild('report4', { read: ElementRef }) report4: ElementRef;
  @ViewChild('report5', { read: ElementRef }) report5: ElementRef;
  @ViewChild('report6', { read: ElementRef }) report6: ElementRef;
  @ViewChild('report7', { read: ElementRef }) report7: ElementRef;
  @ViewChild('report8', { read: ElementRef }) report8: ElementRef;

  public subscriptions: Subscription[] = [];
  public lockPremium = true;

  constructor(public reportService: ReportsService, public stateService: StateService, public customerService: CustomerService) { }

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

  public embedReport(embedReport: EmbedReportViewModel, nativeElement: any): void {
    const config = this.reportService.getIEmbedConfigurationBase(embedReport);
    const report = this.reportService.embedPowerBiReport(nativeElement, config);
    report.on('loaded', event => {
      nativeElement.classList.add('loaded');
    } );
  }

  public initReportsExternal(): void {
    const ids = environment.homeReportIds.manufacturer;
    const customerGuid = this.stateService.currentUser.customerCTidv1;

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.score).subscribe((x: EmbedReportViewModel) => {
        this.embedReport(x, this.report1.nativeElement);
      }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.engagementTrends)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report2.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.ads)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report3.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.search)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report4.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.marketShare)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report5.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.quoteWins)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report6.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.quoteLosses)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report7.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getEmbedReport(customerGuid, ids.downloads)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report8.nativeElement);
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
        this.embedReport(x, this.report1.nativeElement);
      }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.engagementTrends, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report2.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.ads, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report3.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.search, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report4.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.marketShare, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report5.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.quoteWins, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report6.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.quoteLosses, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report7.nativeElement);
        }));

    this.subscriptions.push(
      this.reportService.getInternalEmbedReport(customerId, ids.downloads, role)
        .subscribe((x: EmbedReportViewModel) => {
          this.embedReport(x, this.report8.nativeElement);
        }));
  }

  public isChildCustomerSelected(): boolean {
    return this.stateService.effectiveChildCustomerId !== this.stateService.effectiveParentCustomerId;
  }
}

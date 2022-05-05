import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { models, Page } from 'powerbi-client';
import { Subscription, forkJoin } from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { CustomerRole } from '../../../models/customer-role';
import { CustomerViewModel } from '../../../models/customer-view-model';
import { EmbedReportViewModel } from '../../../models/embed-report-view-model';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { ReportViewModel } from '../../../models/report-view-model';
import { UserViewModel } from '../../../models/user-view-model';
import { CustomerService } from '../../../services/customer.service';
import { ErrorService } from '../../../services/error.service';
import { LogService } from '../../../services/log.service';
import { ModalService, ModalSize } from '../../../services/modal.service';
import { ReportsService } from '../../../services/reports.service';
import { StateService } from '../../../services/state.service';
import { StorageService } from '../../../services/storage.service';
import { UserService } from '../../../services/user.service';
import { ChooseCompanyViewModel } from '../../models/choose-company-view-model';
import { ChooseCompanyComponent } from '../choose-company/choose-company.component';

@Component({
  selector: 'app-reports-tabbed',
  templateUrl: './reports-tabbed.component.html',
  styleUrls: [ './reports-tabbed.component.scss']
})
export class ReportsTabbedComponent implements OnInit, OnDestroy, AfterViewInit {


  @ViewChildren('reportViews', {read: ElementRef}) reportViews: QueryList<ElementRef>;


  public childCustomers: CustomerViewModel[];
  public isBookmarkStateSet = false;
  public isPageBookmarked = false;
  public reports: ReportViewModel[] = [];
  public showChooseCompanyButton = false;
  public showError = false;
  public showInvalidCustomerError = false;
  public supportEmailAddress = environment.supportEmailAddress;
  public user: UserViewModel;
  public bsModalRef: BsModalRef;
  public reportLayoutType: models.LayoutType;
  public reportBookmarkName = '';
  public reportTabs: { title: string; name: string; report: EmbedReportViewModel; element: ElementRef; tooltip: string }[];
  public activeTab: any;
  public loading = false;

  private embedToken: EmbedTokenViewModel;
  private report: any;
  private resizeTimer: any;
  private tabChangeTimer: any;
  private subscriptions: Subscription[] = [];


  public get isChildCustomerSelected(): boolean {
    return this.stateService.effectiveChildCustomerId !== this.stateService.effectiveParentCustomerId;
  }

  public get isUserParent(): boolean {
    return (this.user.customerId.toString() === this.stateService.effectiveParentCustomerId);
  }

  public get role(): string {
    return this.customerService.getCustomerRoleFromString(
      this.stateService.effectiveRole
    );
  }

  public get isInternalRoleSelected(): boolean {
    return this.role === CustomerRole.internal;
  }

  public get isUserInternal(): boolean {
    return this.user.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase();
  }

  constructor(
    public reportsService: ReportsService,
    public customerService: CustomerService,
    public logService: LogService,
    public stateService: StateService,
    public storageService: StorageService,
    public userService: UserService,
    public modalService: ModalService,
    public errorService: ErrorService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  @HostListener('window:resize', ['$event']) onResize() {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => {
      this.handleWindowResize();
    }, 500);
  }

  async ngOnInit(): Promise<void> {
    const user = this.stateService.currentUser;
    if (user.customerId === -1) {
      this.showInvalidCustomerError = true;
    } else {
      this.initUserData(user);
      this.initReportAndChildData();
      this.createTabs();
      //sets page to ads to start
      this.activeTab = this.reportTabs.find(obj => obj.name === this.reportTabs[0].name);
      let validName = false
      for(var link of this.reportTabs){
        if(location.pathname === ('/reports/' + link.name)) validName = true;
      }
      if(location.pathname === '/reports' || !validName){
        this.routeChange(this.reportTabs[0].name);
      }
    }
  }

  ngAfterViewInit(): void {
    this.addElementsToTabs();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  public initUserData(user: UserViewModel): void {
    this.user = user;
  }

  public createTabs() {
    const customerRole = this.customerService.getCustomerRoleFromString(this.stateService.effectiveRole);
    switch(customerRole){
      case(CustomerRole.manufacturer):
        this.createManufacturerTabs();
        break;
      case(CustomerRole.contractor):
        this.createContractorTabs();
        break;
      case(CustomerRole.internal):
        this.createInternalTabs();
        break;
      default:
        this.showError = true;
    }
  }

  public createManufacturerTabs() {
    this.reportTabs = [
      {
        title: 'Ads', name: 'ads', report: null, element: null,
        tooltip: 'Search to Ads'
      },
      {
        title: 'Item Search', name: 'itemSearch', report: null, element: null,
        tooltip: 'Search for Trade Service Item Search'
      },
      {
        title: 'downloads', name: 'downloads', report: null, element: null,
        tooltip: 'Where your customers are downloading your items'
      },
      {
        title: 'Market Share', name: 'marketShare', report: null, element: null,
        tooltip: 'How you are benchmarking against your competitors'
      },
      {
        title: 'Estimates', name: 'estimates', report: null, element: null,
        tooltip: 'Where your Customers are using your items prior to winning the job'
      },
      {
        title: 'Quotes', name: 'quotes', report: null, element: null,
        tooltip: 'Where your Customers are quoting your content to your Distributors'
      },
      {
        title: 'Project Insights', name: 'projectInsights', report: null, element: null,
        tooltip: 'Where your Customers are quoting your content to your Distributors'
      },
      {
        title: 'Models', name: 'models', report: null, element: null,
        tooltip: 'Where your Customers are using your content when creating 3D models'
      }
    ];
  }

  public createContractorTabs(){
    this.reportTabs = [
      {
        title: 'SysQue', name: 'sysque', report: null, element: null,
        tooltip: 'Click to go to SysQue Data'
      },
      {
        title: 'MEPcontent', name: 'mepContent', report: null, element: null,
        tooltip: 'Click to go to MEPcontent Data'
      },
      {
        title: 'FabShop', name: 'fabShop', report: null, element: null,
        tooltip: 'Click to go to FabShop Data'
      }
    ]
  }

  public createInternalTabs(){
    this.reportTabs = [
      {
        title: 'Trimble Components', name: 'trimbleComponents', report: null, element: null,
      	tooltip: 'Click to go to Trimble Components'
      },
      {
        title: 'Account Utility', name: 'accountUtility', report: null, element: null,
	      tooltip: 'Click to go to Account Utility'
      },
      {
        title: 'Site Analytics', name: 'siteAnalytics', report: null, element: null,
      	tooltip: 'Click to go to Site Analytics'
      },
      {
        title: 'Login Data', name: 'loginData', report: null, element: null,
      	tooltip: 'Click to go to Login Data'
      },
      {
        title: 'SysQue Activity', name: 'sysqueActivity', report: null, element: null,
	      tooltip: 'Click to go to SysQue Activity'
      },
      {
        title: 'Raw Contribution', name: 'rawContribution', report: null, element: null,
	    tooltip: 'Click to go to Raw Contribution'
      },
      {
        title: 'Manufacturer Gap Analysis', name: 'manufacturersGap', report: null, element: null,
	    tooltip: 'Click to go to Manufacturer Gap Analysis'
      }
	  ]
  }
  public addElementsToTabs() {
    this.reportViews.forEach((reportElement, index) => {
      this.reportTabs[index].element = reportElement;
    });
  }

  public initReportAndChildData(): void {
    // Get Reports List and Child Customer List
    const reportsObservable = this.reportsService.getAllReports(this.user.customerRole, this.user.customerIsPremium);
    const childObservable = this.customerService.getAllChildrenForCustomer(+this.stateService.effectiveParentCustomerId);
    const joinObservable = forkJoin([reportsObservable, childObservable])
      .pipe(catchError(ErrorService.handleHttpErrorResponse));

    this.subscriptions.push(
      joinObservable.subscribe(result => {
        this.initReportDisplay(result[0], result[1]);
      },
        async () => {
          this.errorService.navigateToErrorPage('An error was encountered while fetching the report list');
        })
    );
  }

  public initReportDisplay(reports: ReportViewModel[], childCustomers: CustomerViewModel[]): void {
    this.reports = reports;
    this.childCustomers = childCustomers;
    this.showChooseCompanyButton = this.isUserParent && (this.childCustomers.length > 1 || this.isChildCustomerSelected);
    this.displayReport();
  }

  public showChooseCompany(): void {
    this.bsModalRef = this.modalService.show(ChooseCompanyComponent, ModalSize.medium);
    this.bsModalRef.content.initForm(this.user, this.reports, this.childCustomers);

    this.subscriptions.push(
      this.bsModalRef.content.closeEvent.subscribe(() => {
        this.modalService.hide(this.bsModalRef);
      })
    );

    this.subscriptions.push(
      this.bsModalRef.content.saveEvent.subscribe((viewModel: ChooseCompanyViewModel) => {
        this.changeCustomer(viewModel.childCustomerId);
        this.modalService.hide(this.bsModalRef);
      })
    );
  }

  public changeCustomer(childCustomerId: number) {
    this.stateService.setEffectiveChildCustomerId(childCustomerId.toString());
    const currentLocation = this.router.url;
    this.router.navigateByUrl('/dummy', { skipLocationChange: true }).then(() => {
        this.router.navigate([currentLocation]);
    });
  };

  public handleWindowResize(): void {
    const newLayoutType = this.getReportLayoutType(window.innerWidth);
    const changeReport = newLayoutType !== this.reportLayoutType;
    this.reportLayoutType = newLayoutType;

    if (changeReport) {
      this.displayReport();
    }
  }

  public displayReport(callback: any = null): void {
    this.reportLayoutType = this.getReportLayoutType(window.innerWidth);
    if(!this.loading) {
      this.loading = true;
      this.stateService.showModalProgress('Loading data...');
    }
    if (this.isUserInternal) {
      this.embedPowerBIReportInternal();
    }
    else if (this.isChildCustomerSelected) {
      this.embedPowerBIReportChild();
    } else {
      this.embedPowerBIReport();
    }

    if (callback) {
      callback();
    }
  }

  public getReportLayoutType(viewWidth: number): models.LayoutType {
    if (viewWidth <= 576) {
      return models.LayoutType.MobilePortrait;
    } else {
      return models.LayoutType.Master;
    }
  }

  public getReportIdForRole(role: string): string {
    const result = this.reports.filter(x => x.friendlyName === role);
    return result.length > 0 ? result[0].id : null;
  }

  public get reportIdForTab() {
    return environment.reportIds[this.stateService.effectiveRole.toLowerCase()][this.activeTab.name];
  }

  public embedPowerBIReport(): void {
    this.subscriptions.push(this.reportsService
      .getEmbedReport(this.user.customerCTidv1, this.reportIdForTab)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          this.activeTab.report = embedReport;
          this.embedBIReport(embedReport);
        },
        (error) => {
          this.showError = true;
          console.error('Get Embed Report Error:', error);
        }
      ));
  }

  public embedPowerBIReportInternal(): void {
    const customerId = this.isInternalRoleSelected ? '' :
      this.isChildCustomerSelected ?
        this.stateService.effectiveChildCustomerId :
        this.stateService.effectiveParentCustomerId;

    this.subscriptions.push(this.reportsService
      .getInternalEmbedReport(customerId, this.reportIdForTab, this.role)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          this.activeTab.report = embedReport;
          this.embedBIReport(embedReport);
        },
        (error) => {
          this.showError = true;
          console.error('Get Embed Report Error:', error);
        }
      ));
  }

  public embedPowerBIReportChild(): void {
    this.subscriptions.push(this.reportsService
      .getChildEmbedReport(this.user.customerCTidv1, this.stateService.effectiveChildCustomerId, this.reportIdForTab)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          // indicates that tab has been loaded
          this.activeTab.report = embedReport;
          this.embedBIReport(embedReport);
        },
        (error) => {
          this.showError = true;
          console.error('Get Embed Report Error:', error);
        }
      ));
  }

  public embedBIReport(embedReport: EmbedReportViewModel): void {
    this.embedToken = embedReport.embedToken;

    const config = this.reportsService.getIEmbedConfigurationBase(embedReport, this.reportLayoutType);
    this.report = this.reportsService.embedPowerBiReport(this.activeTab.element.nativeElement, config);

    this.report.off('loaded');
    this.report.on('loaded', () => {
      setTimeout(() => {
        this.setTokenExpirationListener(-1) /* minutes before expiration */;
        this.loading = false;
        this.stateService.hideModalProgress();
      }, 2000);
    });

    this.report.off('error');
    this.report.on('error', (event) => {
      console.error('Report Display Error:', event.detail);
      setTimeout(() => {
        this.setTokenExpirationListener(-1) /* minutes before expiration */;
        this.loading = false;
        this.stateService.hideModalProgress();
      }, 2000);
    });
  }

  public setTokenExpirationListener(minutesToRefresh = 2): void {
    const currentTime = Date.now();
    const expiration = Date.parse(this.embedToken.expiration);
    const safetyInterval = minutesToRefresh * 60 * 1000;
    const timeout = expiration - currentTime - safetyInterval;

    // if token already expired, generate new token and set the access token

    if (timeout <= 0) {
      this.displayReport(() => {
        this.logService.writeLine('displayReport() called to update the expired embed token');
      });
    } else {
      this.logService.writeLine('Report Embed Token will be updated in ' + timeout + ' milliseconds.');

      setTimeout(() => {
        this.displayReport(() => {
          this.logService.writeLine(['displayReport() called at the requested interval', timeout]);
        });
      }, timeout);
    }
  }


  public async routeChange(tabName: string): Promise<any> {
    this.activeTab = this.reportTabs.find(obj => obj.name === tabName);

    this.router.navigate([tabName], { relativeTo: this.route });
    // displays report on first time
    if (!this.activeTab.report) {
      this.displayReport();
    }
  }
}

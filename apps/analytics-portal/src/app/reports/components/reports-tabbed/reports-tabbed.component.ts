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
import { TabDirective } from 'ngx-bootstrap/tabs';
import { models } from 'powerbi-client';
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
import { InternalNotificationService } from '../../../services/internal-notification.service';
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
  styleUrls: [ './reports-tabbed.component.scss'],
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
  public reportTabs: {
    title: string;
    name: string;
    disabled: string;
    report: EmbedReportViewModel;
    element: ElementRef;
    tooltip: string;
    dormant: string;
  }[];
  public activeTab: any;
  public loading = false;
  public storedTab: TabDirective;

  public embedToken: EmbedTokenViewModel;
  private report: any;
  private resizeTimer: any;
  private subscriptions: Subscription[] = [];

  private expirationTimers: any[] = [];

  constructor(
    public reportsService: ReportsService,
    public customerService: CustomerService,
    public logService: LogService,
    public stateService: StateService,
    public storageService: StorageService,
    public userService: UserService,
    public modalService: ModalService,
    public errorService: ErrorService,
    public internalNotificationService: InternalNotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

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

  public get reportIdForTab() {
    return environment.reportIds[this.stateService.effectiveRole.toLowerCase()][this.activeTab.name];
  }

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
      let validName = false;
      for(const link of this.reportTabs){
        if(location.pathname === ('/reports/' + link.name)) {
          validName = true;
        }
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
    this.expirationTimers.forEach(e => clearInterval(e));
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
        title: 'Content Health', name:'contentHealth', disabled: null, report: null, element: null,
        tooltip: 'Quality of your content data and its performance in searches', dormant: null
      }
    ];
    if(this.user.customerIsPremium){
      this.reportTabs = this.reportTabs.concat(
      [
        {
          title: 'Ads', name: 'ads', disabled: null, report: null, element: null,
          tooltip: 'Search to Ads', dormant: null
        },
        {
          title: 'Item Search', name: 'itemSearch', disabled: null, report: null, element: null,
          tooltip: 'Search for Trade Service Item Search', dormant: null
        },
        {
          title: 'Downloads', name: 'downloads', disabled: null, report: null, element: null,
          tooltip: 'Where your customers are downloading your items', dormant: null
        },
        {
          title: 'Estimates', name: 'estimates', disabled: null, report: null, element: null,
          tooltip: 'Where your Customers are using your items prior to winning the job',
          dormant: 'The next version of Construction Analytics is under development. ' +
           'The tool will show Contractor content usage through the Trimble ecosystem, including our Estimation products.  ' +
           'Please contact your account representative if you are interested in providing guidance on how this tool can ' +
           'provide the maximum value to your business.'
        },
        {
          title: 'Quotes', name: 'quotes', disabled: null, report: null, element: null,
          tooltip: 'Where your Customers are quoting your content to your Distributors', dormant: null
        },
        {
          title: 'Models', name: 'models', disabled: null, report: null, element: null,
          tooltip: 'Where your Customers are using your content when creating 3D models', dormant: null
        }
      ]
      );
    }
    else{
      this.reportTabs = this.reportTabs.concat(
        [
          {
            title: 'Ads', name: 'ads',
            disabled: 'This report tracks the performance of ads you can purchase on our Trade Service'+
            ' content pricing platform. Purchasing advertisements is available to premium users.',
             report: null, element: null,
            tooltip: 'Requires Premium', dormant: null
          },
          {
            title: 'Item Search', name: 'itemSearch',
            disabled: 'This report shows how, when, and where contractors are searching for your content ' +
             'data in the Trade Services database to implement in pre-construction.',
            report: null, element: null,
            tooltip: 'Requires Premium', dormant: null
          },
          {
            title: 'Downloads', name: 'downloads',
            disabled: 'This report shows how, when, and where contractors are downloading your content data' +
            ' into their estimation products for estimation.',
            report: null, element: null,
            tooltip: 'Requires Premium', dormant: null
          },
          {
            title: 'Estimates', name: 'estimates',
            disabled: 'This report shows how, when, and where contractors are using your content' +
            ' data in their estimation software.',
            report: null, element: null,
            tooltip: 'Requires Premium', dormant: null
          },
          {
            title: 'Quotes', name: 'quotes',
            disabled: 'This report shows how, when, and where contractors are requesting updated ' +
             'pricing from distributors to use in their estimation and bidding process.',
            report: null, element: null,
            tooltip: 'Requires Premium', dormant: null
          },
          {
            title: 'Models', name: 'models',
            disabled: 'This report shows how, when, and where'+
            ' contractors are using your content data in their modeling software.',
            report: null, element: null,
            tooltip: 'Requires Premium', dormant: null
          }
        ]
        );
    }
  }

  public createContractorTabs(){
    this.reportTabs = [
      {
        title: 'SysQue', name: 'sysque', disabled: null, report: null, element: null,
        tooltip: 'Click to go to SysQue Data', dormant: null
      },
      {
        title: 'MEPcontent', name: 'mepContent', disabled: null, report: null, element: null,
        tooltip: 'Click to go to MEPcontent Data', dormant: null
      },
      {
        title: 'FabShop', name: 'fabShop', disabled: null, report: null, element: null,
        tooltip: 'Click to go to FabShop Data', dormant: null
      }
    ];
  }

  public createInternalTabs(){
    this.reportTabs = [
      {
        title: 'Trimble Components', name: 'trimbleComponents', disabled: null, report: null, element: null,
      	tooltip: 'Click to go to Trimble Components', dormant: null
      },
      {
        title: 'Account Utility', name: 'accountUtility', disabled: null, report: null, element: null,
	      tooltip: 'Click to go to Account Utility', dormant: null
      },
      {
        title: 'Site Analytics', name: 'siteAnalytics', disabled: null, report: null, element: null,
      	tooltip: 'Click to go to Site Analytics', dormant: null
      },
      {
        title: 'Login Data', name: 'loginData', disabled: null, report: null, element: null,
      	tooltip: 'Click to go to Login Data', dormant: null
      },
      {
        title: 'SysQue Activity', name: 'sysqueActivity', disabled: null,  report: null, element: null,
	      tooltip: 'Click to go to SysQue Activity', dormant: null
      },
      {
        title: 'Raw Contribution', name: 'rawContribution', disabled: null, report: null, element: null,
	    tooltip: 'Click to go to Raw Contribution', dormant: null
      },
      {
        title: 'Manufacturer Gap Analysis', name: 'manufacturersGap', disabled: null, report: null, element: null,
	    tooltip: 'Click to go to Manufacturer Gap Analysis', dormant: null
      },
      {
        title: 'QBR', name: 'qbr', disabled: null, report: null, element: null,
	      tooltip: 'Click to go to QBR', dormant: null
      }
	  ];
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
    if(this.activeTab.dormant !== null || this.activeTab.disabled !== null){
      return;
   }
    this.reportLayoutType = this.getReportLayoutType(window.innerWidth);
    if(!this.loading && !this.activeTab.report) {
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

  public embedPowerBIReport(): void {
    this.subscriptions.push(this.reportsService
      .getEmbedReport(this.user.customerCTidv1, this.reportIdForTab)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          if(!this.activeTab.report){
            this.embedBIReport(embedReport);
          }
          // indicates that tab has been loaded
          this.activeTab.report = embedReport;
          this.reportsService.resetEmbedToken(this.activeTab.element.nativeElement, this.activeTab.report);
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
          if(!this.activeTab.report){
            this.embedBIReport(embedReport);
          }
          // indicates that tab has been loaded
          this.activeTab.report = embedReport;
          this.reportsService.resetEmbedToken(this.activeTab.element.nativeElement, this.activeTab.report);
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
          if(!this.activeTab.report){
            this.embedBIReport(embedReport);
          }
          // indicates that tab has been loaded
          this.activeTab.report = embedReport;
          this.reportsService.resetEmbedToken(this.activeTab.element.nativeElement, this.activeTab.report);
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

  public setTokenExpirationListener(minutesToRefresh = 3): void {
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

      this.expirationTimers.push(setTimeout(() => {
        // whichever timer runs out first will reset everything
        this.expirationTimers.forEach(e => clearInterval(e));
        this.reportTabs.forEach(t => {
          if(t.name !== this.activeTab.name){
            if(t.report){
              this.reportsService.resetHtmlElement(t.element.nativeElement);
            }
              t.report = null;
          }
        });

        this.displayReport(() => {
          this.logService.writeLine(['displayReport() called at the requested interval', timeout]);
        });

        this.setTokenExpirationListener(-1);
      }, timeout));
    }
  }

  public sendMarketingEmail(tabName: string){
    this.internalNotificationService.showRequestPremiumSuccess();
    this.subscriptions.push(this.internalNotificationService.sendRequestPremium(tabName).subscribe(() => {
    },
    (error) => {
      this.errorService.navigateToErrorPage('Error sending premium account request');
    }));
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

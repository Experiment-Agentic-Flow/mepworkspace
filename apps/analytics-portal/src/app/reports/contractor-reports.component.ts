import { Component, ElementRef, ViewChild } from '@angular/core';
import { ReportsBaseComponent } from './reports-base.component';
import { ReportsService } from '../services/reports.service';
import { CustomerService } from '../services/customer.service';
import { LogService } from '../services/log.service';
import { StateService } from '../services/state.service';
import { ModalService } from '../services/modal.service';
import { ErrorService } from '../services/error.service';
import { InternalNotificationService } from '../services/internal-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerRole } from '../models/customer-role';


@Component({
  selector: 'app-contractor-reports',
  templateUrl: './contractor-reports.component.html',
  styleUrls: [ './reports.component.scss'] //will need its own scss - i doubt the report sizing
  //will work the same, and we don't need all the tab stuff
})

export class ContractorReportsComponent extends ReportsBaseComponent {
  @ViewChild('reportElement', { read: ElementRef }) reportElement: ElementRef;
  public reportName: string;
  public expirationTimer: any;
  public errorMessage = 'There was an error.';

  constructor(
    public reportsService: ReportsService,
    public customerService: CustomerService,
    public logService: LogService,
    public stateService: StateService,
    public modalService: ModalService,
    public errorService: ErrorService,
    public internalNotificationService: InternalNotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super(reportsService,
      logService,
      stateService,
      modalService,
      errorService);
      this.stateService.setHideHeaderFooterAndNav(true);

      this.reportName = this.route.snapshot.params['name'];
      if(this.reportName === 'redirected'){
        this.displayError('Page not available.'); //Product had a specific message for contractor users here
      }
  }

  public get reportId(): string {
    switch(this.reportName){
      case('sysQue'):
        return '865a9159-dab8-43cb-8124-69c27e44a402';
      case('mepContent'):
        return '443247a1-8107-41e6-91b7-4a9df494c4b7';
      case('fabShop'):
        return '3d22e6f2-0111-44a6-8fc7-d751927f1004';
      default:
        return 'aah';
    }
  }

  async ngOnInit(): Promise<void> {
    if(this.customerService.getCustomerRoleFromString(
      this.stateService.currentUser.customerRole) !== CustomerRole.contractor){
      this.router.navigateByUrl('/home');
    }
    super.ngOnInit();
  }

  ngAfterViewInit() {
    if(!this.showError){
      this.embedPowerBIReport(this.reportId, this.reportElement.nativeElement);

      this.subscriptions.push(this.reportLoaded.subscribe(
        (loaded) => {
          if(loaded){
            this.setTokenExpirationListener(-1) /* minutes before expiration */;
          }
        }
      ));
    }
  }

  public setTokenExpirationListener(minutesToRefresh = 3): void {
    const currentTime = Date.now();
    const expiration = Date.parse(this.embedToken.expiration);
    const safetyInterval = minutesToRefresh * 60 * 1000;

    // How long until refresh
    const timeout = expiration - currentTime - safetyInterval;

    // if token already expired, generate new token and set the access token

    if (timeout <= 0) {
      this.embedPowerBIReport(this.reportId, this.reportElement.nativeElement);
      this.logService.writeLine(['embedPowerBIReport() called at the requested interval', timeout]);

    } else {
      this.logService.writeLine('Report Embed Token will be updated in ' + timeout + ' milliseconds.');

      this.expirationTimer = setTimeout(() => {


      this.reportsService.resetHtmlElement(this.reportElement.nativeElement);

      this.embedPowerBIReport(this.reportId, this.reportElement.nativeElement);
      this.logService.writeLine(['embedPowerBIReport() called at the requested interval', timeout]);


        this.setTokenExpirationListener(-1);
      }, timeout);
    }
  }

  public displayError(msg: string){
    this.showError = true;
    this.errorMessage = msg;
  }
}

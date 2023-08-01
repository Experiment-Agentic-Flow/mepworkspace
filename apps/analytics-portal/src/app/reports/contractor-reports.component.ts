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
import { environment } from '../../environments/environment';


@Component({
  selector: 'app-contractor-reports',
  templateUrl: './contractor-reports.component.html',
  styleUrls: [ './contractor-reports.component.scss']
})

export class ContractorReportsComponent extends ReportsBaseComponent {
  @ViewChild('reportElement', { read: ElementRef }) reportElement: ElementRef;
  public reportName: string = null;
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
    //redirect all users who are not Contractors to /home. If they got this far then the user at the least has a valid TID
    if(this.customerService.getCustomerRoleFromString(this.stateService.currentUser.customerRole)
    !== CustomerRole.contractor){
      this.router.navigateByUrl('/home');
      return;
    }
    if(this.stateService.contractorLicense === false){
      this.displayError('license marketing message');
    }
    //contractor reports don't have any header or footer navigational controls, including logout
    this.stateService.setHideHeaderFooterAndNav(true);

    this.reportName = this.route.snapshot.params['name'];
    if(this.reportName === 'redirected'){
      this.displayError('Page not available.'); //Product had a specific message for contractor users here
    }
  }

  //TODO: we need error message for users accessing report which they might not have access to.
  //This is different from general error message such as Page not found or mistyped url

  public get reportId(): string {
    if(!this.reportName){
      this.displayError('Unrecognized report');
      return null;
    }
    switch(this.reportName.toLowerCase()){
      case('sysque'):
        return environment.reportIds.contractor.sysque;
      case('fabshop'):
        return environment.reportIds.contractor.fabShop;
      default:
        this.displayError('Unrecognized report');
        return null;
    }
  }

  public get reportFriendlyName(): string {
    if(!this.reportName){
      this.displayError('Unrecognized report');
      return null;
    }
    switch(this.reportName.toLowerCase()){
      case('sysque'):
        return 'Sysque';
      case('fabshop'):
        return 'Fabshop';
      default:
        this.displayError('Unrecognized report');
        return null;
    }
  }

  async ngOnInit(): Promise<void> {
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

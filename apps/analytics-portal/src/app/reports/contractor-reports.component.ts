import { Component, ElementRef, ViewChild } from '@angular/core';
import { ReportsBaseComponent } from './reports-base.component';
import { ReportsService } from '../services/reports.service';
import { CustomerService } from '../services/customer.service';
import { LogService } from '../services/log.service';
import { StateService } from '../services/state.service';
import { ModalService, ModalSize } from '../services/modal.service';
import { ErrorService } from '../services/error.service';
import { InternalNotificationService } from '../services/internal-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerRole } from '../models/customer-role';
import { environment } from '../../environments/environment';
import { UserService } from '../services/user.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { IdentityService } from '../services/identity.service';
import { CustomerModel } from '../models/customer-model';
import { CustomerSelectComponent } from './contractor/customer-select.component';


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
  public modalRef: BsModalRef;
  public selectingCompany = true;

  constructor(
    public reportsService: ReportsService,
    public customerService: CustomerService,
    public logService: LogService,
    public stateService: StateService,
    public modalService: ModalService,
    public errorService: ErrorService,
    public internalNotificationService: InternalNotificationService,
    public userService: UserService,
    public identityService: IdentityService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super(reportsService,
      logService,
      stateService,
      modalService,
      errorService);
    //redirect all users who are not Contractors to /home. If they got this far then the user at the least has a valid TID
    if(this.stateService.currentUser.customerRole !== '' &&//allow empty role bc if a user's company isn't in db they. won't have a role
       this.customerService.getCustomerRoleFromString(this.stateService.currentUser.customerRole)
    !== CustomerRole.contractor){
      this.router.navigateByUrl('/home');
      return;
    }
    //contractor reports don't have any header or footer navigational controls, including logout
    this.stateService.setHideHeaderFooterAndNav(true);

    this.reportName = this.route.snapshot.params['name'];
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

      this.userService.getAllCustomers().subscribe((options) => {
        if(options.length > 1){
          // customer select
          const initial = {
            companies: options
          };
          this.modalRef = this.modalService.show(CustomerSelectComponent, ModalSize.large, true, initial);
          this.modalRef.content.selectEvent.subscribe((choice) => {
            if(choice.id < 0){
              this.displayError('not in snowflake error');
            }
            else if(choice.id === 0){
              this.displayError('license marketing message');
            }
            else {
              this.stateService.setEffectiveParentCustomer(choice);
              this.stateService.setEffectiveChildCustomer(choice);
              const sendChoice = {
                id: choice.id,
                name: choice.name,
                role: CustomerRole.contractor
              } as CustomerModel;
              this.identityService.addCustomerIdClaims(sendChoice, sendChoice);
              this.selectingCompany = false;
            }
            this.modalService.hide(this.modalRef);
          });
        }
        else if(options.length < 1 || this.stateService.currentUser.customerId < 0){
          this.displayError('license marketing message');
        }
        else{
          this.selectingCompany = false;
          if(!this.showError){
            this.embedPowerBIReport(this.reportId, this.reportElement.nativeElement);
          }
        }
      });// TODO error handle

  }

  ngAfterViewInit() {
    if(!this.showError){
      this.subscriptions.push(this.stateService.settingClaims.subscribe(
        setting => {
          console.log(setting);
          if(setting || this.selectingCompany){
            return;
          }

          this.embedPowerBIReport(this.reportId, this.reportElement.nativeElement);
        }
      ));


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

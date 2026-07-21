import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockFactory } from '../../testing/mock-factory';
import { MockCustomerService } from '../../testing/mocks/mock-customer.service';
import { MockErrorService } from '../../testing/mocks/mock-error.service';
import { MockLogService } from '../../testing/mocks/mock-log.service';
import { MockModalService } from '../../testing/mocks/mock-modal.service';
import { MockReportsService } from '../../testing/mocks/mock-reports.service';
import { MockStateService } from '../../testing/mocks/mock-state.service';
import { MockStorageService } from '../../testing/mocks/mock-storage.service';
import { CustomerRole } from '../models/customer-role';
import { CustomerService } from '../services/customer.service';
import { ErrorService } from '../services/error.service';
import { LogService } from '../services/log.service';
import { ModalService } from '../services/modal.service';
import { ReportsService } from '../services/reports.service';
import { StateService } from '../services/state.service';
import { StorageService } from '../services/storage.service';
import * as models from 'powerbi-models';
import { TabbedReportsComponent } from './tabbed-reports.component';
import { ErrorComponent } from '../shared/error/error.component';
import { RouterTestingModule } from '@angular/router/testing';
import { ElementRef, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { InternalNotificationService } from '../services/internal-notification.service';
import { MockInternalNotificationService } from '../../testing/mocks/mock-internal-notification.service';
import { ContractorReportsComponent } from './contractor-reports.component';
import { IdentityService } from '../services/identity.service';
import { MockIdentityService } from '../../testing/mocks/mock-identity-service';
import { AccountViewModel } from '../models/responses/account-view-model';
import { of, throwError } from 'rxjs';
import { ChooseCompanyComponent } from '../shared/profile/choose-company/choose-company.component';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { CustomerSelectComponent } from './contractor/customer-select.component';

describe('ContractorReportsComponent', () => {
  let component: ContractorReportsComponent;
  let fixture: ComponentFixture<ContractorReportsComponent>;
  const dummyElement = document.createElement('div');

  const v1customers = [
    {
      customerName: 'customerA',
      customerSource: 'LMP',
      snowflakeId: 12345,
      isLicensed: true,
    },
    {
      customerName: 'customerB',
      customerSource: 'LMP',
      snowflakeId: -1,
      isLicensed: true,
    },
    {
      customerName: 'customerC',
      customerSource: 'LMP',
      snowflakeId: 12345,
      isLicensed: false,
    },
  ] as AccountViewModel[];

  const emsCustomers = [
    {
      customerName: 'customerA',
      customerSource: 'EMS',
      snowflakeId: 12345,
      isLicensed: true,
    },
    {
      customerName: 'customerB',
      customerSource: 'EMS',
      snowflakeId: -1,
      isLicensed: true,
    },
    {
      customerName: 'customerC',
      customerSource: 'EMS',
      snowflakeId: 12345,
      isLicensed: false,
    },
  ] as AccountViewModel[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContractorReportsComponent],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: LogService, useClass: MockLogService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
        { provide: StorageService, useClass: MockStorageService },
        { provide: ModalService, useClass: MockModalService },
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: InternalNotificationService, useClass: MockInternalNotificationService },
        provideZoneChangeDetection(),
      ],

      imports: [
        HttpClientModule,
        RouterTestingModule.withRoutes([
          { path: 'error', component: ErrorComponent },
          { path: 'dummy', component: ContractorReportsComponent },
          { path: 'sysque', component: ContractorReportsComponent },
        ]),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date());
    fixture = TestBed.createComponent(ContractorReportsComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveRole(CustomerRole.contractor);
    component.showError = true;
    component.reportName = 'sysque';
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    jest.useRealTimers();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load a report', () => {
    component.showError = false;
    component.selectingCompany = false;

    component.ngAfterViewInit();
    expect(component.showError).toBeFalsy();
  });

  it('should not load a report if company selection is open', () => {
    component.showError = false;
    component.selectingCompany = true;

    const spy = jest.spyOn(component, 'embedPowerBIReport');
    component.ngAfterViewInit();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should call logService.writeLine when calling setTokenExpirationListener', async () => {
    const spy = jest.spyOn(component.logService, 'writeLine');
    component.embedToken = {
      token: 'token',
      expiration: new Date().toString(),
    };

    component.reportElement = new ElementRef(dummyElement);

    component.setTokenExpirationListener();
    expect(spy).toHaveBeenCalled();
  });

  it('should call displayReport when calling setTokenExpirationListener after expiration', async () => {
    const spy = jest.spyOn(component, 'embedPowerBIReport');
    component.embedToken = {
      token: 'token',
      expiration: new Date().toString(),
    };

    component.reportElement = new ElementRef(dummyElement);

    component.setTokenExpirationListener(10);
    expect(spy).toHaveBeenCalled();
  });

  it('should return Fabshop from reportfriendlyname if the reportname is fabshop', () => {
    component.reportName = 'FABSHOP';
    expect(component.reportFriendlyName).toEqual('Fabshop');
  });

  it('should return Sysque from reportfriendlyname if the reportname is fabshop', () => {
    component.reportName = 'SYSQUE';
    expect(component.reportFriendlyName).toEqual('SysQue');
  });

  it('should show an error from reportfriendlyname if the reportname is unrecognized', () => {
    component.reportName = 'INCORRECT';
    expect(component.reportFriendlyName).toBeNull();
    expect(component.displayError).toBeTruthy();
  });

  it('should show an error from reportfriendlyname if the reportname is null', () => {
    component.reportName = null;
    expect(component.reportFriendlyName).toBeNull();
    expect(component.displayError).toBeTruthy();
  });

  it('should return an id for a valid reportname from reportId', () => {
    component.reportName = 'FABSHOP';
    expect(component.reportId).not.toBeNull();
  });

  it('should show an error from reportId if the reportname is null', () => {
    component.reportName = null;
    expect(component.reportId).toBeNull();
    expect(component.displayError).toBeTruthy();
  });

  it('should show an error from reportId if the reportname is unrecognized', () => {
    component.reportName = 'INCORRECT';
    expect(component.reportId).toBeNull();
    expect(component.displayError).toBeTruthy();
  });

  it('should show an error if there are no licensed accounts', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([]));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.showError).toBeTruthy();
  });

  it('should show an error if the userservice returns an error', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(throwError({ status: 500 }));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.showError).toBeTruthy();
  });

  it('should load report when user has 1 LMP licensed account', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([v1customers[0]]));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.showError).toBeFalsy();
  });

  it('should not load report when user has 1 LMP licensed account if an error has already shown', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([v1customers[0]]));

    component.showError = true;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.showError).toBeTruthy();
  });

  it('should load report when user has 1 EMS licensed account and can check out a license', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([emsCustomers[0]]));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.showError).toBeFalsy();
  });

  it('should show error when user has 1 EMS licensed account and cannot check out a license', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([emsCustomers[0]]));
    jest.spyOn(component.identityService, 'createLicenseRequest').mockReturnValue(of(false));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.errorMessage).toEqual(component.errorMessageLicense);
  });

  it('should show error when user has 1 EMS licensed account and there is an error checking out a license', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([emsCustomers[0]]));
    jest.spyOn(component.identityService, 'createLicenseRequest').mockReturnValue(throwError({ status: 500 }));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.errorMessage).toEqual(component.errorMessageLicense);
  });

  it('should show error when user has 1 EMS licensed account but no snowflake id', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of([emsCustomers[1]])); //snowflake -1

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    expect(component.errorMessage).toEqual(component.errorMessageSnowflake);
  });

  it('should load report when user selects a licensed customer', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of(v1customers));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    component.modalRef.content.selectEvent.emit(v1customers[0]); //valid customer

    expect(component.showError).toBeFalsy();
  });

  it('should show an error when a user selects an unlicensed customer', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of(v1customers));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    component.modalRef.content.selectEvent.emit(v1customers[2]); //unlicensed customer

    expect(component.errorMessage).toEqual(component.errorMessageLicense);
  });

  it('should show an error when a user selects a customer not in snowflake', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of(v1customers));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    component.modalRef.content.selectEvent.emit(v1customers[1]); //snowflake -1

    expect(component.errorMessage).toEqual(component.errorMessageSnowflake);
  });

  it('should show an error when the customer selection component returns an error', async () => {
    jest.spyOn(component.userService, 'getAllCustomers').mockReturnValue(of(v1customers));

    component.showError = false;
    component.selectingCompany = false;

    await component.ngOnInit();
    component.modalRef.content.errorEvent.emit();

    expect(component.showError).toBeTruthy();
  });
});

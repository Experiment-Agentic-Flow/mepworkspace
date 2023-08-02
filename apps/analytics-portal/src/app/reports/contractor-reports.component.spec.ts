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
import { TabsModule } from 'ngx-bootstrap/tabs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { InternalNotificationService } from '../services/internal-notification.service';
import { MockInternalNotificationService } from '../../testing/mocks/mock-internal-notification.service';
import { ContractorReportsComponent } from './contractor-reports.component';
import { IdentityService } from '../services/identity.service';
import { MockIdentityService } from '../../testing/mocks/mock-identity-service';


describe('ContractorReportsComponent', () => {
  let component: ContractorReportsComponent;
  let fixture: ComponentFixture<ContractorReportsComponent>;
  const dummyElement = document.createElement('div');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContractorReportsComponent ],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: LogService, useClass: MockLogService },
        { provide: ReportsService, useClass: MockReportsService },
        { provide: StateService, useClass: MockStateService },
        { provide: StorageService, useClass: MockStorageService },
        { provide: ModalService, useClass: MockModalService},
        { provide: IdentityService, useClass: MockIdentityService},
        { provide: InternalNotificationService, useClass: MockInternalNotificationService},
  ],

      imports: [HttpClientModule,
        RouterTestingModule.withRoutes([
        {path: 'error', component: ErrorComponent},
        {path: 'dummy', component: TabbedReportsComponent},
        {path: 'sysque', component: ContractorReportsComponent}
      ])],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();
  });

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date());
    fixture = TestBed.createComponent(ContractorReportsComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveRole(CustomerRole.contractor);
    component.showError = true;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
    jasmine.clock().uninstall();
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});

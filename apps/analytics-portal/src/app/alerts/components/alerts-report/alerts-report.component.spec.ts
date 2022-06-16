import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BsModalService } from 'ngx-bootstrap/modal';
import { MockModalService } from '../../../../testing/mocks/mock-modal.service';
import { MockStateService } from '../../../../testing/mocks/mock-state.service';
import { MockUserService } from '../../../../testing/mocks/mock-user.service';
import { AlertMonitor } from '../../../models/alert-monitor';
import { AlertTrigger } from '../../../models/alert-trigger';
import { CustomerRole } from '../../../models/customer-role';
import { ReportsTabbedComponent } from '../../../reports/components/reports-tabbed/reports-tabbed.component';
import { ModalService } from '../../../services/modal.service';
import { StateService } from '../../../services/state.service';
import { UserService } from '../../../services/user.service';

import { AlertsReportComponent } from './alerts-report.component';

describe('AlertsReportComponent', () => {
  let component: AlertsReportComponent;
  let fixture: ComponentFixture<AlertsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertsReportComponent ],
      providers: [BsModalService,
        { provide: ModalService, useClass: MockModalService },
        { provide: UserService, useClass: MockUserService },
        { provide: StateService, useClass: MockStateService }],
      imports: [HttpClientModule, RouterTestingModule.withRoutes([
        {path: 'quotes', component: ReportsTabbedComponent}
      ])]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertsReportComponent);
    component = fixture.componentInstance;
    component.stateService.setEffectiveRole(CustomerRole.manufacturer);
    component.alert =  {
      alertDefinitionId: 'alert1',
      name: 'abra',
      trigger: AlertTrigger.count,
      count: 10,
      monitor: AlertMonitor.adClick,
      ads: ['anad'],
      notificationEndDate: '2025/05/17',
      dataStartDate: '2020/2/03',
      dataEndDate: '2022/04/15',
      isNotifiedByEmail: true
    };
    fixture.detectChanges();
  });

  fit('should create', () => {
    expect(component).toBeTruthy();
  });
});

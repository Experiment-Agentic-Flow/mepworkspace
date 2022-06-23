import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AlertsService } from 'apps/analytics-portal/src/app/services/alerts.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { MockAlertsService } from 'apps/analytics-portal/src/testing/mocks/mock-alerts.service';

import { AlertsComponent } from './alerts.component';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { BehaviorSubject, of, Subscription } from 'rxjs';

describe('AlertsComponent', () => {
  let component: AlertsComponent;
  let fixture: ComponentFixture<AlertsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertsComponent ],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: AlertsService, useClass: MockAlertsService }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getAlerts and init alerts on init', fakeAsync(() => {
    const alerts = [new AlertViewModel()];
    const getAlertsSpy = spyOn(component.alertsService, 'getAlerts').and.returnValue(new BehaviorSubject({data: alerts}));
    const setAlertsSpy = spyOn(component.stateService, 'setAlerts');
    component.ngOnInit();
    tick();
    expect(getAlertsSpy).toHaveBeenCalled();
    expect(setAlertsSpy).toHaveBeenCalledWith(alerts);
  }));

  it('should unsubscribe from all subscriptions when calling ngOnDestroy', () => {
    component.subscriptions.push(of('test').subscribe(() => {
      component.ngOnDestroy();
      component.subscriptions.forEach((s: Subscription) => {
        expect(s.closed).toEqual(true);
      });
    }));
  });
});

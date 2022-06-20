import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { AlertTrigger } from '../../models/alert-trigger';
import { StateService } from '../../services/state.service';

import { AlertSetupComponent } from './alert-setup.component';

describe('AlertSetupComponent', () => {
  let component: AlertSetupComponent;
  let fixture: ComponentFixture<AlertSetupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertSetupComponent ],
      providers: [
        { provide: StateService, useClass: MockStateService },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  fit('should create', () => {
    expect(component).toBeTruthy();
  });

  fit('should run onTriggerFreqChange() for daily', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.daily);
    let endDateControl = component.alertForm.get('notificationEndDate');
    let countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  fit('should run onTriggerFreqChange() for weekly', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange("Weekly");
    let endDateControl = component.alertForm.get('notificationEndDate');
    let countControl = component.alertForm.get('triggerCount'); 

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  fit('should run onTriggerFreqChange() for monthly', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.monthly);
    let endDateControl = component.alertForm.get('notificationEndDate');
    let countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  fit('should run onTriggerFreqChange() for count', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.count);
    let endDateControl = component.alertForm.get('notificationEndDate');
    let countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeTruthy();
  });
});

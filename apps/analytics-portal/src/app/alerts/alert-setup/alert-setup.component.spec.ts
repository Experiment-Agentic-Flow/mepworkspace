import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Validators } from '@angular/forms';
import { FiltersService } from 'apps/analytics-portal/src/app/services/ads.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { MockAdsService } from 'apps/analytics-portal/src/testing/mocks/mock-ads.service';
import moment from 'moment';
import { AlertMonitor } from '../../models/alert-monitor';
import { AlertTrigger } from '../../models/alert-trigger';
import { StateService } from '../../services/state.service';

import { AlertSetupComponent } from './alert-setup.component';
import { ErrorService } from 'apps/analytics-portal/src/app/services/error.service';
import { MockErrorService } from 'apps/analytics-portal/src/testing/mocks/mock-error.service';
import { AlertsService } from 'apps/analytics-portal/src/app/services/alerts.service';
import { MockAlertsService } from 'apps/analytics-portal/src/testing/mocks/mock-alerts.service';

describe('AlertSetupComponent', () => {
  let component: AlertSetupComponent;
  let fixture: ComponentFixture<AlertSetupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertSetupComponent ],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: FiltersService, useClass: MockAdsService},
        { provide: ErrorService, useClass: MockErrorService},
        { provide: AlertsService, useClass: MockAlertsService}
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should run onTriggerFreqChange() for daily', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.Daily);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  it('should run onTriggerFreqChange() for weekly', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.Weekly);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  it('should run onTriggerFreqChange() for default', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(undefined);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  it('should run onTriggerFreqChange() for monthly', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.Monthly);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  it('should disable the alert form and set step to the input if the nextstep is 4 when proceedToNextStep is called', () => {
    const disableSpy = spyOn(component.alertForm, 'disable');
    component.proceedToNextStep(4);
    expect(disableSpy).toHaveBeenCalled();
    expect(component.step).toBe(4);
  });

  it('should enable the alert form if the nextstep is not 4 when proceedToNextStep is called', () => {
    const enableSpy = spyOn(component.alertForm, 'enable');
    component.proceedToNextStep(1);
    expect(enableSpy).toHaveBeenCalled();
    expect(component.step).toBe(1);
  });

  it('should emit a null returnEvent when cancel is called', () => {
    const returnSpy = spyOn(component.returnEvent, 'emit');
    component.cancel();
    expect(returnSpy).toHaveBeenCalled();
  });


  it('should run onTriggerFreqChange() for count', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange('Count');
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeTruthy();
  });

  it('should fill out the form on init', () => {
    component.alert.monitor = AlertMonitor.AdClick;
    component.alert.trigger = AlertTrigger.Weekly;
    component.alert.dataStartDate = new Date(moment().format('YYYY-MM-DD')).toISOString();
    component.alert.dataEndDate = new Date(moment().add(1, 'year').format('YYYY-MM-DD')).toISOString();
    component.alert.notificationEndDate = new Date(moment().format('YYYY-MM-DD')).toISOString();

    component.ngOnInit();

    expect(component.alertForm.value.monitorSelection).not.toEqual('');
    expect(component.alertForm.value.triggerSelection).not.toEqual('');
  });

  it('should set isNotifiedByEmail in control to alert value ', () => {
    component.alert.isNotifiedByEmail = true;

    component.ngOnInit();

    expect(component.alertForm.value.sendEmail).toEqual(true);
  });

  it('should set selectedAds in control to alert value ', () => {
    component.alert.ads = [];

    component.ngOnInit();

    expect(component.alertForm.value.selectedAds).toEqual([]);
  });

  it('should fill out the form on init', () => {

    component.validateDateRange([new Date(moment().add(1, 'days').format('YYYY-MM-DD')),
      new Date(moment().add(1, 'years').add(3, 'days').format('YYYY-MM-DD'))]);

    expect(component.validDateRange).toEqual(true);

    component.validateDateRange([new Date(moment().add(-3, 'days').format('YYYY-MM-DD')),
      new Date(moment().add(-2, 'days').format('YYYY-MM-DD'))]);

    expect(component.validDateRange).toEqual(false);
  });

  it('should call create on submit', () => {
    const createSpy = spyOn(component.alertsService, 'createAlert').and.returnValue(of(''));
    component.submit();


    expect(createSpy).toHaveBeenCalled();
  });

  it('should call navigateToErrorPage', () => {
    const createSpy = spyOn(component.alertsService, 'createAlert').and.returnValue(throwError('error'));
    const errorSpy = spyOn(component.errorService, 'navigateToErrorPage');

    component.submit();

    expect(errorSpy).toHaveBeenCalled();
  });
});

import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AlertsService } from '../services/alerts.service';
import { StateService } from '../services/state.service';
import { MockStateService } from '../../testing/mocks/mock-state.service';
import { MockAlertsService } from '../../testing/mocks/mock-alerts.service';

import { AlertsComponent } from './alerts.component';
import { AlertViewModel } from '../models/alert-view-model';
import { BehaviorSubject, of, Subscription, throwError } from 'rxjs';
import { AlertTrigger } from '../models/alert-trigger';
import { AlertMonitor } from '../models/alert-monitor';
import { ToastService } from '../services/toast.service';
import { MockToastService } from '../../testing/mocks/mock-toast-service';
import { CustomerService } from '../services/customer.service';
import { MockCustomerService } from '../../testing/mocks/mock-customer.service';
import { RouterTestingModule } from '@angular/router/testing';
import { HomeManufacturerComponent } from '../../app/home/components/home-manufacturer/home-manufacturer.component';
import { ErrorService } from '../services/error.service';
import { MockErrorService } from '../../testing/mocks/mock-error.service';
import { GetAlertViewModel } from '../models/get-alert-view-model';
import { AlertSearchFiltersViewModel } from '../models/alert-search-filters-view-model';
import { CustomerRole } from '../models/customer-role';
import { CustomerFeatureType } from '../models/customer-feature-type';
import { ResponseModel } from '../models/responses/response-model';
import { InternalNotificationService } from '../services/internal-notification.service';
import { MockInternalNotificationService } from '../../testing/mocks/mock-internal-notification.service';
import { FiltersService } from '../services/filters.service';
import { MockFiltersService } from '../../testing/mocks/mock-filters.service';

describe('AlertsComponent', () => {
  let component: AlertsComponent;
  let fixture: ComponentFixture<AlertsComponent>;

  const fakeAlert: AlertViewModel = {
    alertDefinitionId: 'id',
    trigger: AlertTrigger.COUNT,
    count: 2,
    monitor: AlertMonitor.ADCLICKS,
    ads: ['ad1', 'ad2'],
    name: 'name',
    dataStartDate: 'startDate',
    dataEndDate: 'endDate',
    notificationEndDate: 'notifEndDate',
    emailSharing: null,
  } as AlertViewModel;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AlertsComponent],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: AlertsService, useClass: MockAlertsService },
        { provide: FiltersService, useClass: MockFiltersService },
        { provide: ToastService, useClass: MockToastService },
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: InternalNotificationService, useClass: MockInternalNotificationService },
        provideZoneChangeDetection(),
      ],
      imports: [RouterTestingModule.withRoutes([{ path: 'home', component: HomeManufacturerComponent }])],
    }).compileComponents();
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
    component.stateService.currentUser.customerRole = CustomerRole.manufacturer;
    const response = new ResponseModel<GetAlertViewModel[]>();
    const alert = new GetAlertViewModel();
    alert.searchFilters = new AlertSearchFiltersViewModel();
    response.data = [alert];
    const getAlertsSpy = jest
      .spyOn(component.alertsService, 'getAlerts')
      .mockReturnValue(new BehaviorSubject(response));
    const setAlertsSpy = jest.spyOn(component.stateService, 'setAlerts');
    component.ngOnInit();
    tick(10);
    expect(getAlertsSpy).toHaveBeenCalled();
    expect(setAlertsSpy).toHaveBeenCalledWith([
      {
        alertDefinitionId: undefined,
        trigger: undefined,
        count: undefined,
        monitor: undefined,
        ads: undefined,
        catalogKeys: undefined,
        regionalFilters: undefined,
        name: undefined,
        dataStartDate: undefined,
        dataEndDate: undefined,
        notificationEndDate: undefined,
        emailSharing: undefined,
      },
    ]);
  }));

  it('should unsubscribe from all subscriptions when calling ngOnDestroy', () => {
    component.subscriptions.push(
      of('test').subscribe(() => {
        component.ngOnDestroy();
        component.subscriptions.forEach((s: Subscription) => {
          expect(s.closed).toEqual(true);
        });
      })
    );
  });

  it('should set isCreating to true and start a new alert model when initiateCreationProcess is called', () => {
    component.initiateCreationProcess();
    expect(component.isCreating).toBe(true);
    expect(component.selectedItem).toEqual(new AlertViewModel());
  });

  it('should set isCreating to false and start a new alert model when initiateCreationProcess is called with a non null value', () => {
    const toastSpy = jest.spyOn(component.toastService, 'success');
    component.disableEditorComponent(new AlertViewModel());
    expect(component.isCreating).toBe(false);
    expect(toastSpy).toHaveBeenCalledWith('Alert successfully created!');
  });

  it('should set the selected item to null when closeAlert is called', () => {
    component.selectedItem = new AlertViewModel();
    component.closeAlert();
    expect(component.selectedItem).toBe(null);
  });

  it('should call deleteAlert and delete the alert when a delete event is received', fakeAsync(() => {
    const alertSpy = jest.spyOn(component.alertsService, 'deleteAlert');
    const stateSpy = jest.spyOn(component.stateService, 'deleteAlert');
    component.selectedItem = fakeAlert;
    component.deleteAlert();
    expect(alertSpy).toHaveBeenCalled();
    expect(stateSpy).toHaveBeenCalled();
  }));

  it('should set isCreating to true when editAlert is called', () => {
    component.editAlert();
    expect(component.isCreating).toEqual(true);
  });

  it('should not redirect to home if customer role is manufacturer', () => {
    component.stateService.currentUser.customerRole = CustomerRole.manufacturer;
    const navigateByUrlSpy = jest.spyOn(component.router, 'navigateByUrl');
    component.ngOnInit();

    expect(navigateByUrlSpy).not.toHaveBeenCalled();
  });

  // it('should set alerts to an empty array if the response to getAlerts is null', () => {
  //   component.stateService.currentUser.customerRole = CustomerRole.manufacturer;
  //   const getAlertsSpy = spyOn(component.alertsService, 'getAlerts').and.returnValue(of(null));
  //   const setAlertsSpy = spyOn(component.stateService, 'setAlerts');
  //   component.ngOnInit();

  //   expect(setAlertsSpy).toHaveBeenCalledWith([]);
  // });

  it('should not display alerts objects when customer is not premium', () => {
    component.stateService.currentUser.customerFeatureType = CustomerFeatureType.premium;
    const getAlertsSpy = jest.spyOn(component.alertsService, 'getAlerts').mockReturnValue(of(null));
    const setAlertsSpy = jest.spyOn(component.stateService, 'setAlerts');
    component.ngOnInit();

    expect(setAlertsSpy).not.toHaveBeenCalled();
    expect(getAlertsSpy).not.toHaveBeenCalled();
  });

  it('should call requestPremium in sendMarketingEmail', () => {
    const spy = jest.spyOn(component.internalNotificationService, 'sendRequestPremium');
    component.sendMarketingEmail();
    expect(spy).toHaveBeenCalledWith('Alerts');
  });

  it('should navigate to the error page if requestPremium fails', () => {
    jest
      .spyOn(component.internalNotificationService, 'sendRequestPremium')
      .mockReturnValue(throwError({ status: 500 }));
    const spy = jest.spyOn(component.errorService, 'navigateToErrorPage');
    component.sendMarketingEmail();
    expect(spy).toHaveBeenCalled();
  });

  it('should return false from showSelectedItem if selectedItem is null', () => {
    component.selectedItem = null;
    expect(component.showSelectedItem).toEqual(false);
  });

  it('should return false from showSelectedItem if selectedItem has a value', () => {
    component.selectedItem = fakeAlert;
    expect(component.showSelectedItem).toEqual(true);
  });
});

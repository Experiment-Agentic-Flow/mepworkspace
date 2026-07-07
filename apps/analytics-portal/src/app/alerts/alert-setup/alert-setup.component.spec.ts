import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { of, throwError } from 'rxjs';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { FiltersService } from '../../services/filters.service';
import { MockStateService } from '../../../testing/mocks/mock-state.service';
import { MockFiltersService } from '../../../testing/mocks/mock-filters.service';
import moment from 'moment';
import { AlertMonitor } from '../../models/alert-monitor';
import { AlertTrigger } from '../../models/alert-trigger';
import { StateService } from '../../services/state.service';
import { AlertSetupComponent } from './alert-setup.component';
import { ErrorService } from '../../services/error.service';
import { MockErrorService } from '../../../testing/mocks/mock-error.service';
import { AlertsService } from '../../services/alerts.service';
import { MockAlertsService } from '../../../testing/mocks/mock-alerts.service';
import { AlertViewModel } from '../../models/alert-view-model';
import { BsDatepickerInputDirective, BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { MockDirective } from 'ng-mocks';
import { NgSelectModule } from '@ng-select/ng-select';

describe('AlertSetupComponent', () => {
  let component: AlertSetupComponent;
  let fixture: ComponentFixture<AlertSetupComponent>;
  let alertsService: AlertsService;
  let errorService: ErrorService;
  let filtersService: FiltersService;

  const mockRegions = [
    {
      stateCode: 'OH',
      stateName: 'Ohio',
      counties: [
        { countyId: 1, countyName: 'Athens', stateName: 'Ohio', stateCode: 'OH' },
        { countyId: 2, countyName: 'Portage', stateName: 'Ohio', stateCode: 'OH' },
        { countyId: 3, countyName: 'Clark', stateName: 'Ohio', stateCode: 'OH' },
      ],
    },
    {
      stateCode: 'MI',
      stateName: 'Michigan',
      counties: [
        { countyId: 4, countyName: 'Bay', stateName: 'Michigan', stateCode: 'MI' },
        { countyId: 5, countyName: 'Clare', stateName: 'Michigan', stateCode: 'MI' },
        { countyId: 6, countyName: 'Delta', stateName: 'Michigan', stateCode: 'MI' },
      ],
    },
    { stateCode: 'TN', stateName: 'Tennessee', counties: [] },
    { stateCode: 'CA', stateName: 'California', counties: [] },
    { stateCode: 'CO', stateName: 'Colorado', counties: [] },
    { stateCode: 'MD', stateName: 'Maryland', counties: [] },
    { stateCode: 'OR', stateName: 'Oregon', counties: [] },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AlertSetupComponent, MockDirective(BsDatepickerInputDirective)],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: FiltersService, useClass: MockFiltersService },
        { provide: ErrorService, useClass: MockErrorService },
        { provide: AlertsService, useClass: MockAlertsService },
        provideZoneChangeDetection(),
      ],
      imports: [
        ReactiveFormsModule,
        //NgSelectModule
      ],
    }).compileComponents();

    alertsService = TestBed.inject(AlertsService);
    errorService = TestBed.inject(ErrorService);
    filtersService = TestBed.inject(FiltersService);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertSetupComponent);
    component = fixture.componentInstance;
    component.alert = new AlertViewModel();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should run onTriggerFreqChange() for daily', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.DAILY);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  it('should run onTriggerFreqChange() for weekly', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger.WEEKLY);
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

    component.onTriggerFreqChange(AlertTrigger.MONTHLY);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeFalsy();
  });

  it('should disable the alert form and set step to the input if the nextstep is 4 when proceedToNextStep is called', () => {
    const disableSpy = jest.spyOn(component.alertForm, 'disable');
    component.proceedToNextStep(4);
    expect(disableSpy).toHaveBeenCalled();
    expect(component.step).toBe(4);
  });

  it('should enable the alert form if the nextstep is not 4 when proceedToNextStep is called', () => {
    const enableSpy = jest.spyOn(component.alertForm, 'enable');
    component.proceedToNextStep(1);
    expect(enableSpy).toHaveBeenCalled();
    expect(component.step).toBe(1);
  });

  it('should emit a null returnEvent when cancel is called', () => {
    const returnSpy = jest.spyOn(component.returnEvent, 'emit');
    component.cancel();
    expect(returnSpy).toHaveBeenCalled();
  });

  it('should run onTriggerFreqChange() for count', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger[AlertTrigger.COUNT]);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeTruthy();
  });

  it('should require dateRange for count', () => {
    expect(component).toBeTruthy();
    component.alert.dataStartDate = 'date';
    component.alert.trigger = AlertTrigger.DAILY;

    component.onTriggerFreqChange(AlertTrigger[AlertTrigger.COUNT]);
    const endDateControl = component.alertForm.get('notificationEndDate');
    const countControl = component.alertForm.get('triggerCount');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
    expect(countControl.hasValidator(Validators.required)).toBeTruthy();
  });

  it('should run onTriggerFreqChange() for daily', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger[AlertTrigger.DAILY]);
    const endDateControl = component.alertForm.get('notificationEndDate');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
  });

  it('should run onTriggerFreqChange() for monthly', () => {
    expect(component).toBeTruthy();

    component.onTriggerFreqChange(AlertTrigger[AlertTrigger.MONTHLY]);
    const endDateControl = component.alertForm.get('notificationEndDate');

    expect(endDateControl.hasValidator(Validators.required)).toBeTruthy();
  });

  it('should fill out the form on init', () => {
    component.alert.monitor = AlertMonitor.ADCLICKS;
    component.alert.trigger = AlertTrigger.WEEKLY;
    component.alert.dataStartDate = new Date(moment().format('YYYY-MM-DD')).toISOString();
    component.alert.dataEndDate = new Date(moment().add(1, 'year').format('YYYY-MM-DD')).toISOString();
    component.alert.notificationEndDate = new Date(moment().format('YYYY-MM-DD')).toISOString();

    component.ngOnInit();

    expect(component.alertForm.value.monitorSelection).not.toEqual('');
    expect(component.alertForm.value.triggerSelection).not.toEqual('');
  });

  it('should fill out the form for count on init', () => {
    component.alert.monitor = AlertMonitor.ADCLICKS;
    component.alert.trigger = AlertTrigger.COUNT;
    component.alert.dataStartDate = new Date(moment().format('YYYY-MM-DD')).toISOString();
    component.alert.dataEndDate = new Date(moment().add(1, 'year').format('YYYY-MM-DD')).toISOString();
    component.alert.notificationEndDate = new Date(moment().format('YYYY-MM-DD')).toISOString();

    component.ngOnInit();

    expect(component.alertForm.value.monitorSelection).not.toEqual('');
    expect(component.alertForm.value.triggerSelection).not.toEqual('');
  });

  it('should set a new notifiactionEndDate if adjustedDate is true', () => {
    component.adjustedDate = true;
    component.notificationDateValidation(false, 7, 8);

    expect(component.alertForm.value.notificationEndDate).not.toEqual('');
  });

  it('should set selectedAds in control to alert value ', () => {
    component.alert.ads = [];

    component.ngOnInit();

    expect(component.alertForm.value.selectedAds).toEqual([]);
  });

  it('should set exisitng emails onInit when they exist', () => {
    component.alert.emailSharing = [
      {
        email: 'test1@test.com',
        alertSharingGuid: 'guid',
        isDeleted: false,
        sendWelcomeNotification: false,
      },
      {
        email: 'test2@test.com',
        alertSharingGuid: 'guid',
        isDeleted: false,
        sendWelcomeNotification: false,
      },
    ];

    component.ngOnInit();

    expect(component.alertForm.value.alertsEmailSharing.length).toEqual(2);
  });

  it('should not set existing emails onInit when they are null', () => {
    component.alert.emailSharing = null;

    component.ngOnInit();

    expect(component.alertForm.value.alertsEmailSharing.length).toEqual(0);
  });

  it('should validate the date range', () => {
    component.dateRangeRequired = true;
    component.validateDateRange([
      new Date(moment().add(1, 'days').format('YYYY-MM-DD')),
      new Date(moment().add(1, 'years').add(3, 'days').format('YYYY-MM-DD')),
    ]);

    expect(component.validDateRange).toEqual(true);

    component.validateDateRange([
      new Date(moment().add(-3, 'days').format('YYYY-MM-DD')),
      new Date(moment().add(-2, 'days').format('YYYY-MM-DD')),
    ]);

    expect(component.validDateRange).toEqual(false);
  });

  it('should call create on submit', () => {
    const createSpy = jest.spyOn(alertsService, 'createAlert').mockReturnValue(of({}));
    component.submit();
    expect(createSpy).toHaveBeenCalled();
  });

  it('should call edit on submit if editing', () => {
    component.alert.name = 'Alert Name';
    const editSpy = jest.spyOn(component.alertsService, 'editAlert');
    component.submit();

    expect(editSpy).toHaveBeenCalled();
  });

  it('should call create on submit when the trigger is daily', () => {
    component.alertForm.get('triggerSelection').patchValue(AlertTrigger[AlertTrigger.DAILY]);
    const createSpy = jest.spyOn(component.alertsService, 'createAlert');
    component.submit();

    expect(createSpy).toHaveBeenCalled();
  });

  it('should call create on submit when the trigger is monthly', () => {
    component.alertForm.get('triggerSelection').patchValue(AlertTrigger[AlertTrigger.MONTHLY]);
    const createSpy = jest.spyOn(component.alertsService, 'createAlert');
    component.submit();

    expect(createSpy).toHaveBeenCalled();
  });

  it('should call create on submit when the trigger is weekly', () => {
    component.alertForm.get('triggerSelection').patchValue(AlertTrigger[AlertTrigger.WEEKLY]);
    const createSpy = jest.spyOn(component.alertsService, 'createAlert');
    component.submit();

    expect(createSpy).toHaveBeenCalled();
  });

  it('should call navigateToErrorPage', () => {
    const createSpy = jest.spyOn(alertsService, 'createAlert').mockReturnValue(throwError(() => new Error('error')));
    const errorSpy = jest.spyOn(errorService, 'navigateToErrorPage');
    component.submit();
    expect(errorSpy).toHaveBeenCalled();
  });

  it('should call navigateToErrorPage if editAlert returns an error', () => {
    component.alert.name = 'Alert Name';
    const editSpy = jest.spyOn(component.alertsService, 'editAlert').mockReturnValue(throwError('error'));
    const errorSpy = jest.spyOn(component.errorService, 'navigateToErrorPage');

    component.submit();

    expect(errorSpy).toHaveBeenCalled();
  });

  it('should return true from adSelection when the monitor is adClick', () => {
    component.alertForm.value.monitorSelection = AlertMonitor[AlertMonitor.ADCLICKS];
    expect(component.adSelection).toEqual(true);
  });

  it('should return true from adSelection when the monitor is adImpressions', () => {
    component.alertForm.value.monitorSelection = AlertMonitor[AlertMonitor.ADIMPRESSIONS];
    expect(component.adSelection).toEqual(true);
  });

  it('should return true from searchSelection when the monitor is itemSearches', () => {
    component.alertForm.value.monitorSelection = AlertMonitor[AlertMonitor.SEARCH];
    expect(component.searchSelection).toEqual(true);
  });

  it('should select all catalogs if an existing search alert with all commodities selected is being edited', () => {
    component.alert.catalogKeys = [];
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.SEARCH],
    });
    const sortSpy = jest.spyOn(component, 'selectAllCatalogs');
    component.proceedToNextStep(2);
    expect(sortSpy).toHaveBeenCalled();
  });

  it('should set the selected counties to selected states on select all for counties', () => {
    component.selectedStates = [mockRegions[0], mockRegions[1]];
    component.selectAllCounties();
    expect(component.alertForm.value.counties.length).toEqual(2);
    expect(component.alertForm.value.counties[0].counties.length).toEqual(3);
  });

  it('should remove the selected state from the array in selectState', () => {
    component.selectedStates = mockRegions;
    component.removeState({ value: mockRegions[1] });
    expect(component.selectedStates.length).toEqual(6);
  });

  it('should return all the catalog numbers for the commodities in a preexisting alert', () => {
    component.hideCatalogs = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
      {
        catalogKey: 'key3',
        commodity: 'No Commodity',
      },
      {
        catalogKey: 'key4',
        commodity: 'com1',
      },
    ];
    component.alert.catalogKeys = ['key1', 'key2', 'key3', 'key4'];

    const catalogs = component.commoditiesToCatalogs();
    expect(catalogs.length).toEqual(4);
  });

  it('should return the correct states and commodities for a preexisting alert', () => {
    component.regionSelect = mockRegions;
    component.alert.regionalFilters = [
      { state: 'OH', counties: [1, 2, 3] },
      { state: 'MI', counties: [4, 5] },
    ];
    component.regionalFiltersForForm();
    expect(component.alertForm.value.counties.length).toEqual(3);
  });

  it('should call getAds on the second step if monitor selection is ads', () => {
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.ADIMPRESSIONS],
    });
    const spy = jest.spyOn(component.filtersService, 'getAds');
    component.proceedToNextStep(2);
    expect(spy).toHaveBeenCalled();
  });

  it('should call getSearch on the second step if monitor selection is itemSearch', () => {
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.SEARCH],
    });
    const spy = jest.spyOn(component.filtersService, 'getSearch');
    component.proceedToNextStep(2);
    expect(spy).toHaveBeenCalled();
  });

  it('should return an array of the correct size from sortCommodities', () => {
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.SEARCH],
    });
    component.alertForm.value.catalogNumbers = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
      {
        catalogKey: 'key3',
        commodity: 'No Commodity',
      },
      {
        catalogKey: 'key4',
        commodity: 'com1',
      },
      {
        catalogKey: 'key5',
        commodity: 'com2',
      },
      {
        catalogKey: 'key6',
        commodity: 'No Commodity',
      },
    ];

    const commodities = component.sortCommodities();
    expect(commodities.length).toEqual(6);
  });

  it('should return an empty array from sortCommodities if all catalog numbers are selected', () => {
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.SEARCH],
    });
    component.alertForm.value.catalogNumbers = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
    ];

    component.catalogNumberSelect = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
    ];

    const commodities = component.sortCommodities();
    expect(commodities.length).toEqual(0);
  });

  it('should return an array of the correct size from sortRegions', () => {
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.SEARCH],
    });
    component.regionalSelectAll = false;
    component.selectedStates = [mockRegions[0], mockRegions[1]];
    component.alertForm.value.counties = [mockRegions[0], mockRegions[1].counties[0], mockRegions[1].counties[1]];
    const sorted = component.sortRegions();

    expect(sorted[0].counties.length).toEqual(3);
    expect(sorted[1].counties.length).toEqual(2);
  });

  it('should return an empty array of from sortRegions if all are selected', () => {
    component.alertForm.patchValue({
      monitorSelection: AlertMonitor[AlertMonitor.SEARCH],
    });
    component.regionalSelectAll = true;
    const sorted = component.sortRegions();

    expect(sorted.length).toEqual(0);
  });

  it('should return null from checkCompanies if monitor is not search', () => {
    component.alertForm.value.monitorSelection = AlertMonitor.ADCLICKS;

    expect(component.checkCompanies()).toEqual(null);
  });

  it('should return an empty array from checkCompanies if monitor is search', () => {
    component.alertForm.value.monitorSelection = AlertMonitor[AlertMonitor.SEARCH];

    expect(component.checkCompanies().length).toEqual(0);
  });

  it('should return true from searchCommodities if the search term is in a commodity name', () => {
    const item = {
      catalogKey: 'abcde',
      commodity: 'efghi',
    };
    expect(component.searchFn('ef', item)).toEqual(true);
  });

  it('should return true from searchCommodities if the search term is in a catalog key', () => {
    const item = {
      catalogKey: 'abcde',
      commodity: 'efghi',
    };
    expect(component.searchFn('ab', item)).toEqual(true);
  });

  it('should return false from disableFilterSelection if companies and commodities are selected', () => {
    component.alertForm.value.selectedAds = [];
    component.alertForm.value.catalogNumbers = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
    ];
    component.alertForm.value.companies = [
      {
        id: 1,
        name: 'name1',
        role: 'role',
      },
    ];

    expect(component.disableFilterSelection()).toEqual(false);
  });

  it('should return true from searchStates if the search term is in a state name', () => {
    const existingItem = mockRegions[0]; //ohio
    expect(component.searchStates('ohi', existingItem)).toEqual(true);
  });

  it('should return true from searchCounties if the search term is in a county name', () => {
    const existingItem = mockRegions[0].counties[0]; //ohio, athens
    expect(component.searchCounties('ath', existingItem)).toEqual(true);
  });

  it('should return true from searchCounties if the search term is in a state name', () => {
    const existingItem = mockRegions[0].counties[0]; //ohio, athens
    expect(component.searchCounties('oh', existingItem)).toEqual(true);
  });

  it('should return false from disableFilterSelection if ads are selected', () => {
    component.alertForm.value.catalogNumbers = [];
    component.alertForm.value.selectedAds = [1, 2, 3];

    expect(component.disableFilterSelection()).toEqual(false);
  });

  it('should return false from disableFilterSelection if there are no catalog numbers', () => {
    component.alertForm.value.catalogNumbers = null;
    component.alertForm.value.selectedAds = [1, 2, 3];

    expect(component.disableFilterSelection()).toEqual(false);
  });

  it('should return false from disableFilterSelection if there are no ads', () => {
    component.alertForm.value.catalogNumbers = [];
    component.alertForm.value.selectedAds = null;

    expect(component.disableFilterSelection()).toEqual(false);
  });

  it('should show the missingCountyMessage if there are no counties for a state that is selected', () => {
    component.selectedStates = [mockRegions[0], mockRegions[1]];

    component.alertForm.value.counties = [
      { countyId: 1, countyName: 'Athens', stateName: 'Ohio', stateCode: 'OH' },
      { countyId: 2, countyName: 'Portage', stateName: 'Ohio', stateCode: 'OH' },
    ];
    component.invalidRegions(true);
    expect(component.missingCountyMessage).toBe(true);
  });

  it('should fill the catalogNumbers selection after selectAllCatalogs is called', () => {
    component.catalogNumberSelect = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
    ];
    component.selectAllCatalogs();

    expect(component.alertForm.value.catalogNumbers.length).toEqual(2);
  });

  it('should filter catalogNumberBuffer to matching values in searchCommodities', () => {
    component.catalogNumberSelect = [
      {
        catalogKey: 'abc',
        commodity: 'com1',
      },
      {
        catalogKey: 'def',
        commodity: 'com2',
      },
      {
        catalogKey: 'aef',
        commodity: 'com2',
      },
    ];

    component.searchCommodities({ term: 'ef' });
    expect(component.catalogNumberBuffer.length).toEqual(2);
  });

  it('should not filter catalogNumberBuffer in searchCommodities when the search term is empty', () => {
    component.catalogNumberSelect = [
      {
        catalogKey: 'abc',
        commodity: 'com1',
      },
      {
        catalogKey: 'def',
        commodity: 'com2',
      },
      {
        catalogKey: 'aef',
        commodity: 'com2',
      },
    ];

    component.searchCommodities({ term: '' });
    expect(component.catalogNumberBuffer.length).toEqual(3);
  });

  it('should call loadmore in onScrollToEnd', () => {
    const spy = jest.spyOn(component, 'loadMore');
    component.onScrollToEnd();
    expect(spy).toHaveBeenCalled();
  });

  it('should not change catalogNumberBuffer in loadMore if a search is in progress', () => {
    component.catalogNumberSelect = [
      {
        catalogKey: 'abc',
        commodity: 'com1',
      },
      {
        catalogKey: 'def',
        commodity: 'com2',
      },
      {
        catalogKey: 'aef',
        commodity: null,
      },
    ];

    component.searchCommodities({ term: 'ef' });
    component.loadMore();

    expect(component.catalogNumberBuffer.length).toEqual(2);
  });

  it('should add more values to catalogNumberBuffer onScroll if end is nearing fetchMore', () => {
    for (let i = 0; i < 30; i++) {
      let commodityName = 'com';
      if (i > 10 && i < 20) {
        commodityName = 'com2';
      } else if (i >= 20) {
        commodityName = 'com3';
      }
      component.catalogNumberSelect = component.catalogNumberSelect.concat([
        {
          catalogKey: 'abc' + i.toString,
          commodity: commodityName,
        },
      ]);
    }
    component.initialBuffer = 10;
    component.fetchMore = 2;
    component.catalogNumberBuffer = component.catalogNumberSelect.slice(0, 11);

    component.onScroll({ end: 10 });

    expect(component.catalogNumberBuffer.length).toEqual(20);
  });

  it('should not add more values to catalogNumberBuffer onScroll if end is not nearing fetchMore', () => {
    for (let i = 0; i < 100; i++) {
      component.catalogNumberSelect = component.catalogNumberSelect.concat([
        {
          catalogKey: 'abc' + i.toString,
          commodity: 'com',
        },
      ]);
    }
    component.initialBuffer = 10;
    component.fetchMore = 2;
    component.catalogNumberBuffer = component.catalogNumberSelect.splice(0, 10);

    component.onScroll({ end: 3 });

    expect(component.catalogNumberBuffer.length).toEqual(10);
  });

  it('should add more values to catalogNumberBuffer onScroll if its size is equal to that of catalogNumberSelect', () => {
    for (let i = 0; i < 100; i++) {
      component.catalogNumberSelect = component.catalogNumberSelect.concat([
        {
          catalogKey: 'abc' + i.toString,
          commodity: 'com',
        },
      ]);
    }
    component.initialBuffer = 10;
    component.fetchMore = 2;
    component.catalogNumberBuffer = component.catalogNumberSelect;

    component.onScroll({ end: 99 });

    expect(component.catalogNumberBuffer.length).toEqual(100);
  });

  it('should return all from catalogsSelected if all catalogs are selected', () => {
    component.catalogNumberSelect = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
    ];
    component.selectAllCatalogs();
    expect(component.catalogsSelected).toEqual('All');
  });

  it('should return the number of catalogs selected from catalogsSelected if not all catalogs are selected', () => {
    component.catalogNumberSelect = [
      {
        catalogKey: 'key1',
        commodity: 'com1',
      },
      {
        catalogKey: 'key2',
        commodity: 'com2',
      },
    ];

    component.alertForm.value.catalogNumbers = [
      {
        catalogCode: 'key1',
        commodity: 'com1',
      },
    ];

    expect(component.catalogsSelected).toEqual(1);
  });

  it('should return All from states selected if all states are selected', () => {
    component.regionSelect = mockRegions;
    component.regionalSelectAll = false;
    component.selectedStates = component.regionSelect;
    expect(component.statesSelected).toEqual('All');
  });

  it('should return All from states selected if regionalSelectAll is true', () => {
    component.regionalSelectAll = true;

    expect(component.statesSelected).toEqual('All');
  });

  it('should return a list of states from states selected', () => {
    component.regionSelect = mockRegions;
    component.regionalSelectAll = false;
    component.selectedStates = [
      { stateCode: 'OH', stateName: 'Ohio', counties: [] },
      { stateCode: 'MI', stateName: 'Michigan', counties: [] },
      { stateCode: 'TN', stateName: 'Tennessee', counties: [] },
      { stateCode: 'CA', stateName: 'California', counties: [] },
      { stateCode: 'CO', stateName: 'Colorado', counties: [] },
      { stateCode: 'MD', stateName: 'Maryland', counties: [] },
    ];
    expect(component.statesSelected).toEqual('Ohio, Michigan, Tennessee, California, Colorado, 1 more');
  });

  it('should return a list of states from a short list of states selected', () => {
    component.regionSelect = mockRegions;
    component.regionalSelectAll = false;
    component.selectedStates = [
      { stateCode: 'OH', stateName: 'Ohio', counties: [] },
      { stateCode: 'MI', stateName: 'Michigan', counties: [] },
    ];
    expect(component.statesSelected).toEqual('Ohio, Michigan');
  });

  it('should return All from counties selected if regionalSelectAll is true', () => {
    component.regionalSelectAll = true;

    expect(component.countiesSelected).toEqual('All');
  });

  it('should return the correct number from counties selected', () => {
    component.regionalSelectAll = false;
    component.alertForm.value.counties = [{ stateCode: 'OH', stateName: 'Ohio', counties: [1, 2, 3] }, 4, 5, 6];

    expect(component.countiesSelected).toEqual(6);
  });

  it('should format the county card for a state selection', () => {
    const item = { stateCode: 'OH', stateName: 'Ohio', counties: [1, 2, 3] };
    expect(component.formatCountyCard(item)).toEqual('Ohio - All Counties');
  });

  it('should format the county card for a county selection', () => {
    const item = { countyName: 'Portage', stateCode: 'OH', stateName: 'Ohio' };
    expect(component.formatCountyCard(item)).toEqual('OH - Portage');
  });

  it('should format dates in MM/DD/yyyy format', () => {
    expect(component.formatDate('2014-02-27T10:00:00')).toEqual('02/27/2014');
  });

  it('should return the email address', () => {
    const res = component.newEmail('a@a.com');
    expect(res).toEqual('a@a.com');
  });

  it('should add the email to the list', () => {
    component.onAdd('a@a.com');
    expect(component.emails).toContain('a@a.com');
  });

  it('should add the email to the list', () => {
    component.onAdd('a@a.com');
    component.onRemove({ value: 'a@a.com' });
    expect(component.emails).not.toContain('a@a.com');
  });

  it('should set valid email address to true if the email array is empty', () => {
    component.emails = [];
    component.validateEmailList();
    expect(component.validEmailList).toBe(true);
  });

  it('should set valid email address to false if there is an invalid address', () => {
    component.emails = ['a'];
    component.validateEmailList();
    expect(component.validEmailList).toBe(false);
  });

  it('should set valid email address to true if all addresses are valid', () => {
    component.emails = ['a@a.com', 'b@b.com'];
    component.validateEmailList();
    expect(component.validEmailList).toBe(true);
  });

  it('should return true from triggerIsCount if the count trigger is selected', () => {
    component.alertForm.get('triggerSelection').patchValue(AlertTrigger[AlertTrigger.COUNT]);

    expect(component.triggerIsCount).toBe(true);
  });

  it('should return true from triggerIsCount if the count trigger is not selected', () => {
    component.alertForm.get('triggerSelection').patchValue(AlertTrigger[AlertTrigger.DAILY]);

    expect(component.triggerIsCount).toBe(false);
  });

  it('should delete and add emails properly in processEmails', () => {
    component.alertForm.value.alertsEmailSharing = ['email2@gmail.com', 'email3.gmail.com'];
    component.alert.emailSharing = [
      {
        email: 'email1@gmail.com',
        alertSharingGuid: 'guid',
        isDeleted: false,
        sendWelcomeNotification: false,
      },
      {
        email: 'email2@gmail.com',
        alertSharingGuid: 'guid',
        isDeleted: false,
        sendWelcomeNotification: false,
      },
    ];

    const processed = component.processEmails();
    expect(processed[0].isDeleted).toBe(true);
    expect(processed[2].sendWelcomeNotification).toBe(true);
  });

  it('should set largeSelectAll to true if the catalog is large enough', () => {
    component.catalogNumberSelect = [];
    for (let index = 0; index < 100001; index++) {
      component.catalogNumberSelect.push({
        catalogKey: index.toString(),
        commodity: (index % 1000).toString(),
      });
    }
    component.selectAllCatalogs();
    expect(component.largeSelectAll).toBe(true);
    component.catalogNumberSelect = [];
  });

  it('should set largeSelectAll to false when clearing catalogs', () => {
    component.largeSelectAll = true;
    component.clearAllCatalogs();
    expect(component.largeSelectAll).toBe(false);
  });

  it('should not allow catalogs to be removed when largeSelectAll is true', () => {
    component.largeSelectAll = true;
    component.removeCatalog();
    expect(component.alertForm.value.catalogNumbers.length).toEqual(1);
  });
});

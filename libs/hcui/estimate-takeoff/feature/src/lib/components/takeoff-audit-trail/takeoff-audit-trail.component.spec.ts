import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffService, StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Currency } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';

import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;

  const estimateTakeoffStateServiceStub = <any>{
    get currency$() {
      return of();
    },
    get selectedPhysicalDrawingId$() {
      return of();
    },
    get selectedDrawingId$() {
      return of();
    },
    get selectedEstimateId$() {
      return of();
    },
    get accessToken$() {
      return of('testToken');
    }
  };

  const estimateTakeoffServiceStub = <any>{
    getTakeoffServiceUrl() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimateTakeoffService, useFactory: () => estimateTakeoffServiceStub },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get the currency$ from EstimatesFacade and set the currencySymbol$', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    spyOnProperty(stateService, 'currency$').and.returnValue(of(expectedCurrency));
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currencySymbol$).toBeDefined();
    const emits = [];
    component.currencySymbol$.subscribe(data => {
      emits.push(data);
      console.log(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emits[0]);
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should use selectedPhysicalDrawingId to create the custom store for the audit trail datagrid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedPhysicalDrawingId$').and.returnValue(of('physicalDrawingId'));
    spyOnProperty(stateService, 'selectedDrawingId$').and.returnValue(of(''));
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(''));

    const estimateTakeoffService: EstimateTakeoffService = TestBed.inject(EstimateTakeoffService);
    spyOn(estimateTakeoffService, 'getTakeoffServiceUrl').and.returnValue('htts://test/takeoff/physicalDrawingId');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.auditTrail).toBeDefined();
    expect(component.auditTrail.key()).toEqual('id');
  });

  it('should use selectedDrawingId to create the custom store for the audit trail datagrid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedPhysicalDrawingId$').and.returnValue(of(''));
    spyOnProperty(stateService, 'selectedDrawingId$').and.returnValue(of('selectedDrawingId'));
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(''));

    const estimateTakeoffService: EstimateTakeoffService = TestBed.inject(EstimateTakeoffService);
    spyOn(estimateTakeoffService, 'getTakeoffServiceUrl').and.returnValue('htts://test/takeoff/selectedDrawingId');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.auditTrail).toBeDefined();
    expect(component.auditTrail.key()).toEqual('id');
  });

  it('should use selectedEstimateId to create the custom store for the audit trail datagrid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'selectedPhysicalDrawingId$').and.returnValue(of(''));
    spyOnProperty(stateService, 'selectedDrawingId$').and.returnValue(of(''));
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('selectedEstimateId'));

    const estimateTakeoffService: EstimateTakeoffService = TestBed.inject(EstimateTakeoffService);
    spyOn(estimateTakeoffService, 'getTakeoffServiceUrl').and.returnValue('htts://test/takeoff/selectedEstimateId');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.auditTrail).toBeDefined();
    expect(component.auditTrail.key()).toEqual('id');
  });

  it('should set the accessToken and content type on the onBeforeSend method', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    let options = {};
    options = component.onBeforeSend('', options, 'testToken');

    expect(options['Authorization']).toEqual('testToken');
    expect(options['Content-type']).toEqual('application/json');
  });
});

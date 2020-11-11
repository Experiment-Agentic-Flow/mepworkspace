import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Currency } from '@hcworkspace/utils-common';
import { of } from 'rxjs';
import { TakeoffAuditTrailBaseComponent } from './takeoff-audit-trail-base.component';

describe('TakeoffAuditTrailBaseComponent', () => {
  let component: TakeoffAuditTrailBaseComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailBaseComponent>;

  const estimatesFacadeStub = <any>{
    get currency$() {
      return of();
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffAuditTrailBaseComponent],
      providers: [{ provide: EstimatesFacade, useFactory: () => estimatesFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get the currency$ from EstimatesFacade and set the currencySymbol$', () => {
    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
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
    const fixture = TestBed.createComponent(TakeoffAuditTrailBaseComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { empty, of } from 'rxjs';
import { TicksheetTotalsComponent } from './ticksheet-totals.component';
import { Store } from '@ngrx/store';
import { EstimatesFacade, Currency } from '@hcworkspace/persist';

describe('TicksheetTotalsComponent', () => {
  let component: TicksheetTotalsComponent;
  let fixture: ComponentFixture<TicksheetTotalsComponent>;

  const estimateFacadeStub = {
    get currency$() {
      return of();
    }
  };

  beforeEach(async(() => {
    const storeStub = <any>{
      select() {
        return empty();
      },
      dispatch(action: any) {}
    };
    TestBed.configureTestingModule({
      declarations: [TicksheetTotalsComponent],
      providers: [
        { provide: Store, useValue: storeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicksheetTotalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get USD currency from EstimatesFacade', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const expectedCurrency = Currency.USD;
    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));

    fixture = TestBed.createComponent(TicksheetTotalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currency$).toBeDefined;

    const emits = [];
    component.currency$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);
  });

  it('should get GBP currency from EstimatesFacade', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const expectedCurrency = Currency.GBP;
    spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));

    fixture = TestBed.createComponent(TicksheetTotalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currency$).toBeDefined;

    const emits = [];
    component.currency$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);
  });
});

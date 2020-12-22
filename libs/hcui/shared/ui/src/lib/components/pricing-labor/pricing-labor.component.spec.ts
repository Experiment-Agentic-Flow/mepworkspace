import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PricingLaborComponent } from './pricing-labor.component';

describe('PricingLaborComponent', () => {
  let component: PricingLaborComponent;
  let fixture: ComponentFixture<PricingLaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [PricingLaborComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PricingLaborComponent);
    component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 12, priceLaborUnit: '100', totalPrice: 11111 },
      labor: { labor: 45, priceLaborUnit: 'Ft', totalLabor: 200 },
      quantity: 1
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('processDataSource() should return priceLaborUnitDisplayValue = priceLaborUnit when priceLaborUnit is a number', () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const dataSource = [
      { priceLaborUnit: '2', totalPrice: 200, quantity: 2, priceLaborUnitDisplayValue: 1 }
    ];

    component.processDataSource(dataSource);
    expect(dataSource[0].priceLaborUnitDisplayValue).toEqual(2);
  });

  it('processDataSource() should return priceLaborUnitDisplayValue = 1 when priceLaborUnit is not numeric ', () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const dataSource = [
      { price: 10, priceLaborUnit: 'EACH', totalPrice: 200, quantity: 2, priceLaborUnitDisplayValue: 3 }
    ];

    component.processDataSource(dataSource);
    expect(dataSource[0].priceLaborUnitDisplayValue).toEqual(1);
  });

  it('onPriceOrLaborChanged() should update the price', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const newPrice = 123.162;
    component.onPriceOrLaborChanged(data, newPrice);

    expect(data.data.price).toEqual(newPrice);
  });

  it('onPriceOrLaborChanged() should update the labor', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const data = { data: { labor: 136.162, priceLaborUnit: '10', totalLabor: 3, quantity: 1 }, setValue: () => {} };
    const newLabor = 34.162;

    component.onPriceOrLaborChanged(data, newLabor);

    expect(data.data.labor).toEqual(newLabor);
  });

  it('onPriceLaborUnitChanged() should update the priceLaborUnitDisplayValue', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const data = { data: { labor: 136.162, priceLaborUnit: '10', totalLabor: 3, quantity: 1, priceLaborUnitDisplayValue: 10 }, setValue: () => {} };
    const newPriceLaborUnitDisplayValue = 100;

    component.onPriceLaborUnitChanged(data, newPriceLaborUnitDisplayValue);

    expect(data.data.priceLaborUnitDisplayValue).toEqual(newPriceLaborUnitDisplayValue);
  });

  it('calculateTotal() should calculate total price/labor', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const price = 30;
    const quantity = 4;
    const priceLaborUnit = 6;

    const result = component.calculateTotal(price, quantity, priceLaborUnit);

    expect(20).toEqual(result);
  });

  it('calculateTotalPrice() should calculate total price', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const rowData = { price: 30, priceLaborUnitDisplayValue: 6 };
    const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

    component.priceLaborQuantity = {
        price: { price: 30, priceLaborUnit: '6', totalPrice: 20 },
        labor: { labor: 40, priceLaborUnit: 'Ft', totalLabor: 200 },
        quantity: 4
      };

    component.calculateTotalPrice(rowData)

    expect(calculateTotalSpy).toHaveBeenCalled();
    component.priceDataEvent.subscribe(data => {
      expect(data.totalPrice).toEqual(20);
    });
  });

  it('calculateTotalPrice() should calculate total labor', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const rowData = { labor: 40, priceLaborUnitDisplayValue: 5 };
    const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

    component.priceLaborQuantity = {
        price: { price: 30, priceLaborUnit: '6', totalPrice: 20 },
        labor: { labor: 40, priceLaborUnit: 'Ft', totalLabor: 80 },
        quantity: 10
      };

    component.calculateTotalLabor(rowData)

    expect(calculateTotalSpy).toHaveBeenCalled();
    component.laborDataEvent.subscribe(data => {
      expect(data.totalLabor).toEqual(80);
    });
  });
});

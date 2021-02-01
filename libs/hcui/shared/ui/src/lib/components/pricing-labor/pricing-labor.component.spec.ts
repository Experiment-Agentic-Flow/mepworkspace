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
      price: { price: 12, totalPrice: 11111 },
      labor: { labor: 45, totalLabor: 200 },
      quantity: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('processDataSource() should return priceLaborUnitDisplayValue = priceLaborUnit when priceLaborUnit is a number', () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const dataSource = [{ priceLaborUnit: '2', totalPrice: 200, quantity: 2, priceLaborUnitDisplayValue: 1 }];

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

  it('onCellChanged() should set the value of dataSource', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const newValue = 123.162;
    const setSpy = spyOn(data, 'setValue');

    component.onCellChanged(data, newValue);

    expect(setSpy).toHaveBeenCalledWith(newValue);
  });

  it('onPricePerLaborUnitChanged() should set the value of priceLaborUnitDisplayValue in takeoff pricing grid', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const newValue = 123;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffPricingGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnitDisplayValue).toEqual(1);
    expect(component.priceDataSource[0].priceLaborUnitDisplayValue).toEqual(newValue);
  });

  it('onPricePerLaborUnitChanged() should set the value of priceLaborUnitDisplayValue in takeoff labor grid', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const newValue = 123;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnitDisplayValue).toEqual(newValue);
    expect(component.priceDataSource[0].priceLaborUnitDisplayValue).toEqual(1);
  });

  it('onPricePerLaborUnitChanged() should not set the value of priceLaborUnitDisplayValue if new value is less than 0', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const newValue = -3;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnitDisplayValue).toEqual(1);
    expect(component.priceDataSource[0].priceLaborUnitDisplayValue).toEqual(1);
  });

  it('onPricePerLaborUnitChanged() should not set the value of priceLaborUnitDisplayValue if new value are not a number', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const newValue = 'string value';
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnitDisplayValue).toEqual(1);
    expect(component.priceDataSource[0].priceLaborUnitDisplayValue).toEqual(1);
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
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 200 },
      quantity: 4,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };

    component.calculateTotalPrice(rowData);

    expect(calculateTotalSpy).toHaveBeenCalled();
    component.priceDataEvent.subscribe(data => {
      expect(data.totalPrice).toEqual(20);
    });
  });

  it('calculateTotalLabor() should calculate total labor', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    const rowData = { labor: 40, priceLaborUnitDisplayValue: 5 };
    const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1'
    };

    component.calculateTotalLabor(rowData);

    expect(calculateTotalSpy).toHaveBeenCalled();
    component.laborDataEvent.subscribe(data => {
      expect(data.totalLabor).toEqual(80);
    });
  });
});

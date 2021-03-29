import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxiColumnTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PricingLaborComponent } from './pricing-labor.component';

describe('PricingLaborComponent', () => {
  let component: PricingLaborComponent;
  let fixture: ComponentFixture<PricingLaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [PricingLaborComponent],
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule]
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
      priceLaborUnitDisplayValue: '1',
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnChanges() should update the datasources', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.ngOnChanges();

    expect(component.laborDataSource[0].priceLaborUnit).toEqual(priceLaborQuantity.priceLaborUnit);
    expect(component.laborDataSource[0].labor).toEqual(priceLaborQuantity.labor.labor);
    expect(component.laborDataSource[0].priceLaborUnitDisplayValue).toEqual(
      priceLaborQuantity.priceLaborUnitDisplayValue
    );
    expect(component.priceDataSource[0].priceLaborUnit).toEqual(priceLaborQuantity.priceLaborUnit);
    expect(component.priceDataSource[0].price).toEqual(priceLaborQuantity.price.price);
    expect(component.priceDataSource[0].priceLaborUnitDisplayValue).toEqual(
      priceLaborQuantity.priceLaborUnitDisplayValue
    );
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

  it('onPriceChanged() should update the priceLaborQuantity, priceDatasource and close the edited cell', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newPrice = 100;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.pricingGrid = <any>{
      instance: {
        closeEditCell() { },
      },
    };
    const closeEditCellSpy = spyOn(component.pricingGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const setSpy = spyOn(data, 'setValue');
    component.onPriceChanged(data, newPrice);

    expect(component.priceLaborQuantity.price.price).toEqual(newPrice);
    expect(component.priceDataSource[0].price).toEqual(newPrice);
    expect(closeEditCellSpy).toHaveBeenCalled();
    expect(setSpy).toHaveBeenCalledWith(newPrice);
  });

  it('onPriceChanged()  should not set the value of price if new value is less than 0', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newPrice = 0;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.pricingGrid = <any>{
      instance: {
        closeEditCell() { },
      },
    };

    fixture.detectChanges();
    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const setSpy = spyOn(data, 'setValue');
    component.onPriceChanged(data, newPrice);

    expect(component.priceLaborQuantity.price.price).toEqual(30);
    expect(component.priceDataSource[0].price).toEqual(30);
    expect(setSpy).toHaveBeenCalledWith(newPrice);
  });

  it('onLaborChanged() should update the priceLaborQuantity, laborDatasource and close the edited cell', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newLabor = 100;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.laborGrid = <any>{
      instance: {
        closeEditCell() { },
      },
    };
    const closeEditCellSpy = spyOn(component.laborGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = { data: { labor: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const setSpy = spyOn(data, 'setValue');

    component.onLaborChanged(data, newLabor);

    expect(component.priceLaborQuantity.labor.labor).toEqual(newLabor);
    expect(component.laborDataSource[0].labor).toEqual(newLabor);
    expect(closeEditCellSpy).toHaveBeenCalled();
    expect(setSpy).toHaveBeenCalledWith(newLabor);
  });

  it('onLaborChanged() should not set the value of labor if new value is less than 0', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newLabor = 0;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.laborGrid = <any>{
      instance: {
        closeEditCell() { },
      },
    };
    const closeEditCellSpy = spyOn(component.laborGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = { data: { labor: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const setSpy = spyOn(data, 'setValue');

    component.onLaborChanged(data, newLabor);

    expect(component.priceLaborQuantity.labor.labor).toEqual(40);
    expect(component.laborDataSource[0].labor).toEqual(40);
    expect(setSpy).toHaveBeenCalledWith(newLabor);
  });


  it('onPricePerLaborUnitChanged() should set the value of priceLaborUnit in takeoff pricing grid', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const newValue = 123;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffPricingGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnit).toEqual(1);
    expect(component.priceDataSource[0].priceLaborUnit).toEqual(newValue);
  });

  it('onPricePerLaborUnitChanged() should set the value of priceLaborUnit in takeoff labor grid', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const newValue = 123;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnit).toEqual(newValue);
    expect(component.priceDataSource[0].priceLaborUnit).toEqual(1);
  });

  it('onPricePerLaborUnitChanged() should not set the value of priceLaborUnit if new value is less than 0', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const newValue = -3;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnit).toEqual(1);
    expect(component.priceDataSource[0].priceLaborUnit).toEqual(1);
  });

  it('onPricePerLaborUnitChanged() should not set the value of priceLaborUnit if new value is null', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    fixture.detectChanges();

    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => { } };
    const newValue = null;
    const setSpy = spyOn(data, 'setValue');

    component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

    expect(setSpy).toHaveBeenCalledWith(newValue);

    expect(component.laborDataSource[0].priceLaborUnit).toEqual(1);
    expect(component.priceDataSource[0].priceLaborUnit).toEqual(1);
  });

  describe('calculateTotalPrice', () => {
    it('should calculate total price and set the new price for priceLaborQuantity', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { price: 30, priceLaborUnit: 6 };
      const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.calculateTotalPrice(rowData);

      expect(calculateTotalSpy).toHaveBeenCalled();
      component.priceLaborQuantityEvent.subscribe((data) => {
        expect(data.price.totalPrice).toEqual(20);
      });
    });

    it('should calculate total price of 0 when the price is 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { price: 30, priceLaborUnit: 6 };
      const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

      component.priceLaborQuantity = {
        price: { price: 0, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.calculateTotalPrice(rowData);

      expect(calculateTotalSpy).toHaveBeenCalled();
      component.priceLaborQuantityEvent.subscribe((data) => {
        expect(data.price.totalPrice).toEqual(0);
      });
    });

    it('should calculate total price of 0 when the priceLaborUnit is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { price: 30, priceLaborUnit: 6 };
      const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceLaborUnit: undefined,
        priceLaborUnitDisplayValue: '1',
      };

      component.calculateTotalPrice(rowData);

      expect(calculateTotalSpy).toHaveBeenCalled();
      component.priceLaborQuantityEvent.subscribe((data) => {
        expect(data.price.totalPrice).toEqual(0);
      });
    });
  });

  describe('calculateTotalLabor', () => {
    it('should calculate total labor and set the new labor for priceLaborQuantity', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { labor: 40, priceLaborUnit: 5 };
      const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.calculateTotalLabor(rowData);

      expect(calculateTotalSpy).toHaveBeenCalled();
      component.priceLaborQuantityEvent.subscribe((data) => {
        expect(data.labor.totalLabor).toEqual(80);
      });
    });

    it('should calculate total labor of 0 when the labor is 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { labor: 40, priceLaborUnit: 5 };
      const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 0, totalLabor: 80 },
        quantity: 10,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.calculateTotalLabor(rowData);

      expect(calculateTotalSpy).toHaveBeenCalled();
      component.priceLaborQuantityEvent.subscribe((data) => {
        expect(data.labor.totalLabor).toEqual(0);
      });
    });

    it('should calculate total labor of 0 when the priceLaborUnit is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { labor: 40, priceLaborUnit: 5 };
      const calculateTotalSpy = spyOn(component, 'calculateTotal').and.callThrough();

      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 10, totalLabor: 80 },
        quantity: 10,
        priceLaborUnit: undefined,
        priceLaborUnitDisplayValue: '1',
      };

      component.calculateTotalLabor(rowData);

      expect(calculateTotalSpy).toHaveBeenCalled();
      component.priceLaborQuantityEvent.subscribe((data) => {
        expect(data.labor.totalLabor).toEqual(0);
      });
    });
  });


  it('should not set priceLaborUnitDisplayValue for priceDataSource and laborDataSource if the component is editable', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    component.editable = true;
    fixture.detectChanges();

    expect(component.laborDataSource[0].priceLaborUnitDisplayValue).toBeUndefined();
    expect(component.priceDataSource[0].priceLaborUnitDisplayValue).toBeUndefined();
  });

  it('should set price to 0 if the priceLaborQuantity.price is not set', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: undefined },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };

    fixture.detectChanges();
    expect(component.priceDataSource[0].price).toEqual(0);
  });

  it('should set labor to 0 if the priceLaborQuantity.labor is not set', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: undefined },
      labor: { labor: undefined },
      priceLaborUnit: 0,
      quantity: 0
    };

    fixture.detectChanges();
    expect(component.laborDataSource[0].labor).toEqual(0);
  });

  const testCases = [
    { editable: false, showPriceLaborUnitColumn: false, expected: false },
    { editable: false, showPriceLaborUnitColumn: true, expected: false },
    { editable: true, showPriceLaborUnitColumn: false, expected: false },
    { editable: true, showPriceLaborUnitColumn: true, expected: true },
  ];

  testCases.forEach((testData) => {
    it(`the priceLaborUnit column should be ${testData.expected ? 'visible' : 'hidden'} if editable is ${testData.editable.toString()} and showPriceLaborUnitedColumn is ${testData.showPriceLaborUnitColumn.toString()}`, () => {
      let fixture = TestBed.createComponent(PricingLaborComponent);
      let component = fixture.componentInstance;
      component.priceLaborQuantity = { price: { price: 30, totalPrice: 20 }, labor: { labor: 40, totalLabor: 80 }, quantity: 10, priceLaborUnit: 1, priceLaborUnitDisplayValue: '1' };
      component.editable = testData.editable;
      component.showPriceLaborUnitColumn = testData.showPriceLaborUnitColumn;

      fixture.detectChanges();

      const priceGridColumn = fixture.debugElement
        .query(By.css('#takeoffPricingGrid'))
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map(e => e.injector.get(DxiColumnTestDoubleComponent))
        .find(c => c.dataField == 'priceLaborUnit');

      expect(priceGridColumn.visible).toBe(testData.expected);

      const laborGridColumn = fixture.debugElement
        .query(By.css('#takeoffLaborGrid'))
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map(e => e.injector.get(DxiColumnTestDoubleComponent))
        .find(c => c.dataField == 'priceLaborUnit');

      expect(laborGridColumn.visible).toBe(testData.expected);
    });
  });

  const testCases2 = [
    { editable: false, showPriceLaborUnitColumn: false, expected: false },
    { editable: false, showPriceLaborUnitColumn: true, expected: true },
    { editable: true, showPriceLaborUnitColumn: false, expected: false },
    { editable: true, showPriceLaborUnitColumn: true, expected: false },
  ];

  testCases2.forEach((testData) => {
    it(`the priceLaborUnitDisplayValue column should be ${testData.expected ? 'visible' : 'hidden'} if editable is ${testData.editable.toString()} and showPriceLaborUnitedColumn is ${testData.showPriceLaborUnitColumn.toString()}`, () => {
      let fixture = TestBed.createComponent(PricingLaborComponent);
      let component = fixture.componentInstance;
      component.priceLaborQuantity = { price: { price: 30, totalPrice: 20 }, labor: { labor: 40, totalLabor: 80 }, quantity: 10, priceLaborUnit: 1, priceLaborUnitDisplayValue: '1' };
      component.editable = testData.editable;
      component.showPriceLaborUnitColumn = testData.showPriceLaborUnitColumn;

      fixture.detectChanges();

      const priceGridColumn = fixture.debugElement
        .query(By.css('#takeoffPricingGrid'))
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map(e => e.injector.get(DxiColumnTestDoubleComponent))
        .find(c => c.dataField == 'priceLaborUnitDisplayValue');

      expect(priceGridColumn.visible).toBe(testData.expected);

      const laborGridColumn = fixture.debugElement
        .query(By.css('#takeoffLaborGrid'))
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map(e => e.injector.get(DxiColumnTestDoubleComponent))
        .find(c => c.dataField == 'priceLaborUnitDisplayValue');

      expect(laborGridColumn.visible).toBe(testData.expected);
    });
  });

  it(`the column width should be 33% if showPriceLaborUnitedColumn is true `, () => {
    let fixture = TestBed.createComponent(PricingLaborComponent);
    let component = fixture.componentInstance;
    component.priceLaborQuantity = { price: { price: 30, totalPrice: 20 }, labor: { labor: 40, totalLabor: 80 }, quantity: 10, priceLaborUnit: 1, priceLaborUnitDisplayValue: '1' };
    component.showPriceLaborUnitColumn = true;

    fixture.detectChanges();

    const priceGridColumns = fixture.debugElement
      .query(By.css('#takeoffPricingGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map(e => e.injector.get(DxiColumnTestDoubleComponent));

    expect(priceGridColumns[0].width).toBe('33%');
    expect(priceGridColumns[1].width).toBe('33%');
    expect(priceGridColumns[2].width).toBe('33%');
    expect(priceGridColumns[3].width).toBe('33%');

    const laborGridColumns = fixture.debugElement
      .query(By.css('#takeoffLaborGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map(e => e.injector.get(DxiColumnTestDoubleComponent));

    expect(laborGridColumns[0].width).toBe('33%');
    expect(laborGridColumns[1].width).toBe('33%');
    expect(laborGridColumns[2].width).toBe('33%');
    expect(laborGridColumns[3].width).toBe('33%');
  });

  it(`the column width should be 50% if showPriceLaborUnitedColumn is false `, () => {
    let fixture = TestBed.createComponent(PricingLaborComponent);
    let component = fixture.componentInstance;
    component.priceLaborQuantity = { price: { price: 30, totalPrice: 20 }, labor: { labor: 40, totalLabor: 80 }, quantity: 10, priceLaborUnit: 1, priceLaborUnitDisplayValue: '1' };
    component.showPriceLaborUnitColumn = false;

    fixture.detectChanges();

    const priceGridColumns = fixture.debugElement
      .query(By.css('#takeoffPricingGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map(e => e.injector.get(DxiColumnTestDoubleComponent))
      .filter(c => c.dataField === 'price' || c.dataField === 'totalPrice');

    expect(priceGridColumns[0].width).toBe('50%');
    expect(priceGridColumns[1].width).toBe('50%');

    const laborGridColumns = fixture.debugElement
      .query(By.css('#takeoffLaborGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map(e => e.injector.get(DxiColumnTestDoubleComponent))
      .filter(c => c.dataField === 'labor' || c.dataField === 'totalLabor');

    expect(laborGridColumns[0].width).toBe('50%');
    expect(laborGridColumns[1].width).toBe('50%');
  });
});

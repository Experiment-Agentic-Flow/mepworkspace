import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxiColumnTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { PricingLaborComponent } from './pricing-labor.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('PricingLaborComponent', () => {
  let component: PricingLaborComponent;
  let fixture: ComponentFixture<PricingLaborComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [PricingLaborComponent],
        imports: [
          TranslocoTestingModule,
          DevextremeTestDoublesModule,
          TranslocoTestingModule,
          TranslocoLocaleModule.init(),
        ],
        providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(PricingLaborComponent);
    component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 12, totalPrice: 11111 },
      labor: { labor: 45, totalLabor: 200 },
      quantity: 1,
      priceUnit: 1,
      laborUnit: 1,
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
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.ngOnChanges({
      priceLaborQuantity: { currentValue: fixture.componentInstance.priceLaborQuantity },
    });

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

  it('ngOnChanges() should set priceLaborQuantity to default if current value is null', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.ngOnChanges({
      priceLaborQuantity: { currentValue: null },
    });

    expect(component.priceLaborQuantity).toEqual({
      price: {
        price: 0,
        totalPrice: 0,
      },
      labor: {
        labor: 0,
        totalLabor: 0,
      },
      quantity: 0,
      priceUnit: 0,
      laborUnit: 0,
      priceLaborUnit: 0,
      priceLaborUnitDisplayValue: '',
    } as any);
  });

  it('By default priceLaborQuantity should set the default values', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.priceLaborQuantity).toEqual({
      price: {
        price: 0,
        totalPrice: 0,
      },
      labor: {
        labor: 0,
        totalLabor: 0,
      },
      quantity: 0,
      priceUnit: 0,
      laborUnit: 0,
      priceLaborUnit: 0,
      priceLaborUnitDisplayValue: '',
    } as any);
  });

  it('onPriceChanged() should update the priceLaborQuantity, priceDatasource and close the edited cell', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newPrice = 100;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.pricingGrid = <any>{
      instance: {
        closeEditCell() {},
      },
    };
    const closeEditCellSpy = spyOn(component.pricingGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const setSpy = spyOn(data, 'setValue');
    component.onPriceChanged(data, newPrice);

    expect(component.priceLaborQuantity.price.price).toEqual(newPrice);
    expect(component.priceDataSource[0].price).toEqual(newPrice);
    expect(closeEditCellSpy).toHaveBeenCalled();
    expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newPrice);
  });

  it('onPriceChanged()  should not set the value of price if new value is less than 0', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newPrice = 0;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.pricingGrid = <any>{
      instance: {
        closeEditCell() {},
      },
    };

    fixture.detectChanges();
    const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const setSpy = spyOn(data, 'setValue');
    component.onPriceChanged(data, newPrice);

    expect(component.priceLaborQuantity.price.price).toEqual(30);
    expect(component.priceDataSource[0].price).toEqual(30);
    expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newPrice);
  });

  [undefined, -1].forEach((newPriceUnit) =>
    it('onPriceUnitChanged() should not set the value of priceUnit if new value is less than 0 or not a number', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      const priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      component.priceLaborQuantity = priceLaborQuantity;

      fixture.detectChanges();

      component.pricingGrid = <any>{
        instance: {
          closeEditCell() {},
        },
      };

      fixture.detectChanges();
      const data = {
        data: { price: 34.162, priceUnit: 2, priceLaborUnit: 100, totalPrice: 3, quantity: 1 },
        setValue: () => {},
      };
      const setSpy = spyOn(data, 'setValue');
      component.onPriceUnitChanged(data, newPriceUnit);

      expect(component.priceLaborQuantity.priceUnit).toEqual(1);
      expect(component.priceDataSource[0].priceUnit).toEqual(1);
      expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newPriceUnit);
    })
  );

  it('onPriceUnitChanged() should update the priceLaborQuantity, priceDatasource and close the edited cell', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newPriceUnit = 100;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.pricingGrid = <any>{
      instance: {
        closeEditCell() {},
      },
    };
    const closeEditCellSpy = spyOn(component.pricingGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = {
      data: { price: 34.162, priceUnit: 100, priceLaborUnit: 100, totalPrice: 3, quantity: 1 },
      setValue: () => {},
    };
    const setSpy = spyOn(data, 'setValue');
    component.onPriceUnitChanged(data, newPriceUnit);

    expect(component.priceLaborQuantity.priceUnit).toEqual(newPriceUnit);
    expect(component.priceDataSource[0].priceUnit).toEqual(newPriceUnit);
    expect(closeEditCellSpy).toHaveBeenCalled();
    expect(setSpy  as jasmine.Spy).toHaveBeenCalledWith(newPriceUnit);
  });

  it('onLaborChanged() should update the priceLaborQuantity, laborDatasource and close the edited cell', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newLabor = 100;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.laborGrid = <any>{
      instance: {
        closeEditCell() {},
      },
    };
    const closeEditCellSpy = spyOn(component.laborGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = { data: { labor: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const setSpy = spyOn(data, 'setValue');

    component.onLaborChanged(data, newLabor);

    expect(component.priceLaborQuantity.labor.labor).toEqual(newLabor);
    expect(component.laborDataSource[0].labor).toEqual(newLabor);
    expect(closeEditCellSpy).toHaveBeenCalled();
    expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newLabor);
  });

  it('onLaborChanged() should not set the value of labor if new value is less than 0', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newLabor = 0;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.laborGrid = <any>{
      instance: {
        closeEditCell() {},
      },
    };
    const closeEditCellSpy = spyOn(component.laborGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = { data: { labor: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
    const setSpy = spyOn(data, 'setValue');

    component.onLaborChanged(data, newLabor);

    expect(component.priceLaborQuantity.labor.labor).toEqual(40);
    expect(component.laborDataSource[0].labor).toEqual(40);
    expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newLabor);
  });

  it('onLaborUnitChanged() should update the priceLaborQuantity, laborDatasource and close the edited cell', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    const newLaborUnit = 100;
    component.priceLaborQuantity = priceLaborQuantity;

    fixture.detectChanges();

    component.laborGrid = <any>{
      instance: {
        closeEditCell() {},
      },
    };
    const closeEditCellSpy = spyOn(component.laborGrid.instance, 'closeEditCell');

    fixture.detectChanges();
    const data = {
      data: { labor: 34.162, laborUnit: 21, priceLaborUnit: 100, totalPrice: 3, quantity: 1 },
      setValue: () => {},
    };
    const setSpy = spyOn(data, 'setValue');

    component.onLaborUnitChanged(data, newLaborUnit);

    expect(component.priceLaborQuantity.laborUnit).toEqual(newLaborUnit);
    expect(component.laborDataSource[0].laborUnit).toEqual(newLaborUnit);
    expect(closeEditCellSpy).toHaveBeenCalled();
    expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newLaborUnit);
  });

  [undefined, -1].forEach(newLaborUnit =>
    it('onLaborUnitChanged() should not set the value of laborUnit if new value is less than 0 or not a number', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      const priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      component.priceLaborQuantity = priceLaborQuantity;

      fixture.detectChanges();

      component.laborGrid = <any>{
        instance: {
          closeEditCell() {},
        },
      };

      fixture.detectChanges();
      const data = {
        data: { labor: 34.162, laborUnit: 21, priceLaborUnit: 100, totalPrice: 3, quantity: 1 },
        setValue: () => {},
      };
      const setSpy = spyOn(data, 'setValue');

      component.onLaborUnitChanged(data, newLaborUnit);

      expect(component.priceLaborQuantity.laborUnit).toEqual(1);
      expect(component.laborDataSource[0].laborUnit).toEqual(1);
      expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newLaborUnit);
    })
  );

  describe('onPricePerLaborUnitChanged()', () => {
    it('should set the value of priceLaborUnit in takeoff pricing grid', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      fixture.detectChanges();

      const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
      const newValue = 123;
      const setSpy = spyOn(data, 'setValue');

      component.onPricePerLaborUnitChanged(data, newValue, 'takeoffPricingGrid');

      expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newValue);

      expect(component.laborDataSource[0].priceLaborUnit).toEqual(1);
      expect(component.priceDataSource[0].priceLaborUnit).toEqual(newValue);
    });

    it('should set the value of priceLaborUnit in takeoff labor grid', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      fixture.detectChanges();

      const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
      const newValue = 123;
      const setSpy = spyOn(data, 'setValue');

      component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

      expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newValue);

      expect(component.laborDataSource[0].priceLaborUnit).toEqual(newValue);
      expect(component.priceDataSource[0].priceLaborUnit).toEqual(1);
    });

    it('should not set the value of priceLaborUnit if new value is less than 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      fixture.detectChanges();

      const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
      const newValue = -3;
      const setSpy = spyOn(data, 'setValue');

      component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

      expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newValue);

      expect(component.laborDataSource[0].priceLaborUnit).toEqual(1);
      expect(component.priceDataSource[0].priceLaborUnit).toEqual(1);
    });

    it('should not set the value of priceLaborUnit if new value is null', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      fixture.detectChanges();

      const data = { data: { price: 34.162, priceLaborUnit: 100, totalPrice: 3, quantity: 1 }, setValue: () => {} };
      const newValue = null;
      const setSpy = spyOn(data, 'setValue');

      component.onPricePerLaborUnitChanged(data, newValue, 'takeoffLaborGrid');

      expect(setSpy as jasmine.Spy).toHaveBeenCalledWith(newValue);

      expect(component.laborDataSource[0].priceLaborUnit).toEqual(1);
      expect(component.priceDataSource[0].priceLaborUnit).toEqual(1);
    });
  });

  describe('Total Price Calculation', () => {
    it('should calculate total price and set the new price for priceLaborQuantity', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      const rowData = { price: 30, priceLaborUnit: 6, priceUnit: 6, laborUnit: 6 };
      component.calculateTotalPrice(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          price: jasmine.objectContaining({
            price: 30,
            totalPrice: 20,
          }),
        })
      );
    });

    it('should calculate total price of 0 when the price is 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.priceLaborQuantity = {
        price: { price: 0, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      const rowData = { price: 0, priceLaborUnit: 6, priceUnit: 6, laborUnit: 6 };
      component.calculateTotalPrice(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          price: jasmine.objectContaining({
            totalPrice: 0,
          }),
        })
      );
    });

    it('should calculate total price of 0 when the priceLaborUnit is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceUnit: 0,
        laborUnit: 0,
        priceLaborUnit: undefined,
        priceLaborUnitDisplayValue: '1',
      };

      const rowData = { price: 0, priceLaborUnit: undefined, priceUnit: 0, laborUnit: 0 };
      component.calculateTotalPrice(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          price: jasmine.objectContaining({
            totalPrice: 0,
          }),
        })
      );
    });

    it('should calculate total price of 0 when the quantity is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: undefined,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      const rowData = { price: 2, priceLaborUnit: 1, priceUnit: 1 };
      component.calculateTotalPrice(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          price: jasmine.objectContaining({
            totalPrice: 0,
          }),
        })
      );
    });

    it('should calculate total price when split price and labor unit is enabled and terms are valid', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');
      component.isSplitPriceAndLaborUnitEnabled = true;
      component.priceLaborQuantity = {
        price: { price: 0, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 1,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      const rowData = { price: 1, priceLaborUnit: 1, priceUnit: 1 };
      component.calculateTotalPrice(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          price: jasmine.objectContaining({
            totalPrice: 1,
          }),
        })
      );
    });

    it('should NOT calculate total price when split price and labor unit is enabled and terms are NOT valid', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');
      component.isSplitPriceAndLaborUnitEnabled = true;
      component.priceLaborQuantity = {
        price: { price: 0, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 0,
        priceUnit: 0,
        laborUnit: 0,
        priceLaborUnit: 0,
        priceLaborUnitDisplayValue: '0',
      };

      const rowData = { price: 0, priceLaborUnit: 0, priceUnit: 0 };
      component.calculateTotalPrice(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          price: jasmine.objectContaining({
            totalPrice: 0,
          }),
        })
      );
    });

    it('should format the total price to 2dp', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.isTotalsCalculationsEnabled = false;

      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: {},
        price: { totalPrice: 100 },
      };
      fixture.detectChanges();

      const rowData = <any>{ price: 40, priceLaborUnit: 5 };
      const totalPrice = component.calculateTotalPrice(rowData);

      expect(totalPrice).toEqual(100);
    });

    it('should NOT calculate total price when totals calculations have been disabled', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: {},
        price: {},
      };
      fixture.detectChanges();

      const rowData = <any>{ price: 4.43, priceLaborUnit: 7 };
      const totalPrice = component.calculateTotalPrice(rowData);

      expect(totalPrice).toEqual(6.33);
    });
  });

  describe('Total Labor Calculation', () => {
    it('should calculate total labor and set the new labor for priceLaborQuantity', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: undefined, totalLabor: undefined },
        quantity: 10,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      const rowData = { labor: 40, priceLaborUnit: 5, laborUnit: 5 };

      component.calculateTotalLabor(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          labor: jasmine.objectContaining({
            labor: 40,
            totalLabor: 80,
          }),
        })
      );
    });

    it('should calculate total labor of 0 when the labor is 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { labor: 0, priceLaborUnit: 5, laborUnit: 5 };

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 0, totalLabor: undefined },
        quantity: 10,
      };

      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.calculateTotalLabor(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          labor: jasmine.objectContaining({
            totalLabor: 0,
          }),
        })
      );
    });

    it('should calculate total labor of 0 when the priceLaborUnit is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { labor: 40, priceLaborUnit: undefined, laborUnit: 0 };

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 0, totalLabor: undefined },
        priceUnit: 0,
        laborUnit: 0,
        quantity: 10,
      };

      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.calculateTotalLabor(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          labor: jasmine.objectContaining({
            totalLabor: 0,
          }),
        })
      );
    });

    it('should calculate total labor of 0 when the quantity is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      const rowData = { labor: 40, priceLaborUnit: 1, laborUnit: 1 };

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 40, totalLabor: 40 },
        quantity: undefined,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
      };

      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.calculateTotalLabor(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          labor: jasmine.objectContaining({
            totalLabor: 0,
          }),
        })
      );
    });

    it('should calculate total labor when split price and labor unit is enabled and terms are valid', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      const rowData = { labor: 40, priceLaborUnit: 1, laborUnit: 1 };
      component.isSplitPriceAndLaborUnitEnabled = true;
      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 40, totalLabor: 40 },
        quantity: 1,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
      };

      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.calculateTotalLabor(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          labor: jasmine.objectContaining({
            totalLabor: 40,
          }),
        })
      );
    });

    it('should NOT calculate total labor when split price and labor unit is enabled and terms are NOT valid', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      const rowData = { labor: 0, priceLaborUnit: 0, laborUnit: 0 };
      component.isSplitPriceAndLaborUnitEnabled = true;
      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 0, totalLabor: 0 },
        quantity: 0,
        priceUnit: 0,
        laborUnit: 0,
        priceLaborUnit: 0,
      };

      component.priceLaborQuantityEvent.emit = jasmine.createSpy('emit');

      component.calculateTotalLabor(rowData);

      expect(component.priceLaborQuantityEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({
          labor: jasmine.objectContaining({
            totalLabor: 0,
          }),
        })
      );
    });

    it('should format the total labor to 3dp', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: {},
        price: {},
      };
      fixture.detectChanges();

      const rowData = <any>{ labor: 4.43, priceLaborUnit: 7 };
      const totalLabor = component.calculateTotalLabor(rowData);

      expect(totalLabor).toEqual(6.329);
    });

    it('should NOT calculate total labor when totals calculations have been disabled', () => {
      const fixture = TestBed.createComponent(PricingLaborComponent);
      const component = fixture.componentInstance;
      component.isTotalsCalculationsEnabled = false;

      const rowData = <any>{ labor: 40, priceLaborUnit: 5 };
      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: { totalLabor: 100 },
        price: {},
      };
      fixture.detectChanges();

      const totalLabor = component.calculateTotalLabor(rowData);

      expect(totalLabor).toEqual(100);
    });
  });

  it('should not set priceLaborUnitDisplayValue for priceDataSource and laborDataSource if the component is editable', async () => {
    const fixture = TestBed.createComponent(PricingLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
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
      priceUnit: 1,
      laborUnit: 1,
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
      priceUnit: 0,
      laborUnit: 0,
      priceLaborUnit: 0,
      quantity: 0,
    };

    fixture.detectChanges();
    expect(component.laborDataSource[0].labor).toEqual(0);
  });

  const testCases = [
    { editable: false, expected: 'read-only-cell' },
    { editable: true, expected: 'editable-cell' },
  ];

  testCases.forEach((testData) => {
    it(`the priceLaborUnit column should have the css class ${
      testData.expected ? 'editable-cell' : 'read-only-cell'
    } if editable is ${testData.editable.toString()}`, () => {
      let fixture = TestBed.createComponent(PricingLaborComponent);
      let component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 80 },
        quantity: 10,
        priceUnit: 1,
        laborUnit: 1,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };
      component.editable = testData.editable;
      component.showPriceLaborUnitColumn = true;

      fixture.detectChanges();

      const priceGridColumn = fixture.debugElement
        .query(By.css('#takeoffPricingGrid'))
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent))
        .find((c) => c.dataField === 'priceLaborUnit');

      expect(priceGridColumn.cssClass).toBe(testData.expected);

      const laborGridColumn = fixture.debugElement
        .query(By.css('#takeoffLaborGrid'))
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent))
        .find((c) => c.dataField == 'priceLaborUnit');

      expect(laborGridColumn.cssClass).toBe(testData.expected);
    });
  });

  it(`the column width should be 33% if showPriceLaborUnitedColumn is true `, () => {
    let fixture = TestBed.createComponent(PricingLaborComponent);
    let component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    component.showPriceLaborUnitColumn = true;

    fixture.detectChanges();

    const priceGridColumns = fixture.debugElement
      .query(By.css('#takeoffPricingGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

    expect(priceGridColumns[0].width).toBe('33%');
    expect(priceGridColumns[1].width).toBe('33%');
    expect(priceGridColumns[2].width).toBe('33%');

    const laborGridColumns = fixture.debugElement
      .query(By.css('#takeoffLaborGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

    expect(laborGridColumns[0].width).toBe('33%');
    expect(laborGridColumns[1].width).toBe('33%');
    expect(laborGridColumns[2].width).toBe('33%');
  });

  it(`the column width should be 50% if showPriceLaborUnitedColumn is false `, () => {
    let fixture = TestBed.createComponent(PricingLaborComponent);
    let component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 30, totalPrice: 20 },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
    component.showPriceLaborUnitColumn = false;

    fixture.detectChanges();

    const priceGridColumns = fixture.debugElement
      .query(By.css('#takeoffPricingGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map((e) => e.injector.get(DxiColumnTestDoubleComponent))
      .filter((c) => c.dataField === 'price' || c.dataField === 'totalPrice');

    expect(priceGridColumns[0].width).toBe('50%');
    expect(priceGridColumns[1].width).toBe('50%');

    const laborGridColumns = fixture.debugElement
      .query(By.css('#takeoffLaborGrid'))
      .queryAll(By.directive(DxiColumnTestDoubleComponent))
      .map((e) => e.injector.get(DxiColumnTestDoubleComponent))
      .filter((c) => c.dataField === 'labor' || c.dataField === 'totalLabor');

    expect(laborGridColumns[0].width).toBe('50%');
    expect(laborGridColumns[1].width).toBe('50%');
  });
});

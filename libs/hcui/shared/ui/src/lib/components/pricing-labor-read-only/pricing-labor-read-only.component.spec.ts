import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PricingLaborReadOnlyComponent } from './pricing-labor-read-only.component';

describe('PricingLaborReadOnlyComponent', () => {
  let component: PricingLaborReadOnlyComponent;
  let fixture: ComponentFixture<PricingLaborReadOnlyComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [PricingLaborReadOnlyComponent],
        imports: [TranslocoTestingModule, DevextremeTestDoublesModule, TranslocoLocaleModule.init()],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
    component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 12, totalPrice: 11111 },
      labor: { labor: 45, totalLabor: 200 },
      quantity: 1,
      priceLaborUnit: 1,
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnChanges() should initialize the priceLaborQuantity and set totals for price and labor', () => {
    const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
    const component = fixture.componentInstance;

    const priceLaborQuantity = {
      price: { price: undefined, totalPrice: 20 },
      labor: { labor: undefined, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: undefined,
    };
    const calculateTotalPriceSpy = spyOn(component, 'setTotalPrice').and.callThrough();
    const calculateTotalLaborSpy = spyOn(component, 'setTotalLabor').and.callThrough();

    component.priceLaborQuantity = priceLaborQuantity;

    component.ngOnChanges();

    fixture.detectChanges();

    expect(component.priceLaborQuantity.price.price).toEqual(0);
    expect(component.priceLaborQuantity.labor.labor).toEqual(0);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(0);
    expect(component.priceLaborQuantity.price.totalPrice).toEqual(0);
    expect(component.priceLaborQuantity.labor.totalLabor).toEqual(0);
    expect(calculateTotalPriceSpy).toHaveBeenCalled();
    expect(calculateTotalLaborSpy).toHaveBeenCalled();
  });

  describe('Total Price Value', () => {
    it('should calculate total price and set the new price for priceLaborQuantity if totals calculation is enabled', async () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = {
        price: { price: 30, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.setTotalPrice();

      expect(component.priceLaborQuantity.price.totalPrice).toEqual(120);
    });

    it('should calculate total price of 0 when the price is 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = {
        price: { price: 0, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
      };

      component.setTotalPrice();

      expect(component.priceLaborQuantity.price.totalPrice).toEqual(0);
    });

    it('should calculate total price of 0 when the priceLaborUnit is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 20 },
        labor: { labor: 40, totalLabor: 200 },
        quantity: 4,
        priceLaborUnit: undefined,
        priceLaborUnitDisplayValue: '1',
      };

      component.setTotalPrice();

      expect(component.priceLaborQuantity.price.totalPrice).toEqual(0);
    });

    it('should format the total price to 2dp', () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        quantity: 5,
        labor: {},
        price: { price: 5.234 },
        priceLaborUnit: 2,
      };
      fixture.detectChanges();

      component.setTotalPrice();

      expect(component.priceLaborQuantity.price.totalPrice).toEqual(13.09);
    });

    it('should NOT calculate total price when totals calculations have been disabled', () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;
      component.totalsCalculationsEnabled = false;

      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: {},
        price: { price: 50, totalPrice: 100 },
        priceLaborUnit: 2,
      };
      fixture.detectChanges();

      component.setTotalPrice();

      expect(component.priceLaborQuantity.price.totalPrice).toEqual(100);
    });
  });

  describe('Total Labor Value', () => {
    it('should calculate total labor and set the new labor for priceLaborQuantity if totals calculation is enabled', async () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 40, totalLabor: undefined },
        quantity: 10,
        priceLaborUnit: 5,
      };

      component.setTotalLabor();

      expect(component.priceLaborQuantity.labor.totalLabor).toEqual(80);
    });

    it('should calculate total labor of 0 when the labor is 0', async () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 0, totalLabor: undefined },
        quantity: 10,
      };

      component.setTotalLabor();

      expect(component.priceLaborQuantity.labor.totalLabor).toEqual(0);
    });

    it('should calculate total labor of 0 when the priceLaborUnit is not set', async () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        price: {},
        labor: { labor: 0, totalLabor: undefined },
        quantity: 10,
        priceLaborUnit: undefined,
      };

      component.setTotalLabor();

      expect(component.priceLaborQuantity.labor.totalLabor).toEqual(0);
    });

    it('should NOT calculate total labor when totals calculations have been disabled', () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;
      component.totalsCalculationsEnabled = false;

      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: { totalLabor: 100 },
        price: {},
      };
      fixture.detectChanges();

      component.setTotalLabor();

      expect(component.priceLaborQuantity.labor.totalLabor).toEqual(100);
    });

    it('should format the total labor to 3dp', () => {
      const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
      const component = fixture.componentInstance;

      component.priceLaborQuantity = <any>{
        quantity: 10,
        labor: { labor: 4.43 },
        price: {},
        priceLaborUnit: 7,
      };
      fixture.detectChanges();

      component.setTotalLabor();

      expect(component.priceLaborQuantity.labor.totalLabor).toEqual(6.329);
    });
  });

  it('should set priceLaborQuantity.price to 0 if the priceLaborQuantity.price is undefined', async () => {
    const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: undefined },
      labor: { labor: 40, totalLabor: 80 },
      quantity: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };

    fixture.detectChanges();
    expect(component.priceLaborQuantity.price.price).toEqual(0);
  });

  it('should set priceLaborQuantity.labor to 0 if the priceLaborQuantity.labor is undefined', async () => {
    const fixture = TestBed.createComponent(PricingLaborReadOnlyComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: undefined },
      labor: { labor: undefined },
      priceLaborUnit: 0,
      quantity: 0,
    };

    fixture.detectChanges();
    expect(component.priceLaborQuantity.labor.labor).toEqual(0);
  });
});

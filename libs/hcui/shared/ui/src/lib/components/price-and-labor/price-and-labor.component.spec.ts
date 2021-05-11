import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PriceAndLaborComponent } from './price-and-labor.component';
import { using } from 'jasmine-test-cases';

describe('PriceAndLaborComponent', () => {
  let component: PriceAndLaborComponent;
  let fixture: ComponentFixture<PriceAndLaborComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [PriceAndLaborComponent],
        imports: [TranslocoTestingModule, DevextremeTestDoublesModule, TranslocoLocaleModule.init()],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(PriceAndLaborComponent);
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

  // it('ngOnChanges() should initialize the priceLaborQuantity and set totals for price and labor', () => {
  //   const fixture = TestBed.createComponent(PriceAndLaborComponent);
  //   const component = fixture.componentInstance;

  //   const priceLaborQuantity = {
  //     price: { price: undefined, totalPrice: 20 },
  //     labor: { labor: undefined, totalLabor: 80 },
  //     quantity: 10,
  //     priceLaborUnit: undefined,
  //   };
  //   const calculateTotalPriceSpy = spyOn(component, 'setTotalPrice').and.callThrough();
  //   const calculateTotalLaborSpy = spyOn(component, 'setTotalLabor').and.callThrough();

  //   component.priceLaborQuantity = priceLaborQuantity;

  //   component.ngOnChanges();

  //   fixture.detectChanges();

  //   expect(component.priceLaborQuantity.price.price).toEqual(0);
  //   expect(component.priceLaborQuantity.labor.labor).toEqual(0);
  //   expect(component.priceLaborQuantity.priceLaborUnit).toEqual(0);
  //   expect(component.priceLaborQuantity.price.totalPrice).toEqual(0);
  //   expect(component.priceLaborQuantity.labor.totalLabor).toEqual(0);
  //   expect(calculateTotalPriceSpy).toHaveBeenCalled();
  //   expect(calculateTotalLaborSpy).toHaveBeenCalled();
  // });

  // describe('Total Price Value', () => {
  //   using
  //     .cases(
  //       [{ price: 30, priceLaborUnit: 1, expectedTotalPrice: 120 }],
  //       [{ price: 0, priceLaborUnit: 1, expectedTotalPrice: 0 }],
  //       [{ price: 30, priceLaborUnit: undefined, expectedTotalPrice: 0 }],
  //       [{ price: 5.234, priceLaborUnit: 2, expectedTotalPrice: 10.47 }]
  //     )
  //     .it('should calculate total price and set the new price for priceLaborQuantity', (payload) => {
  //       const fixture = TestBed.createComponent(PriceAndLaborComponent);
  //       const component = fixture.componentInstance;

  //       component.priceLaborQuantity = {
  //         price: { price: payload.price, totalPrice: 20 },
  //         labor: { labor: 40, totalLabor: 200 },
  //         quantity: 4,
  //         priceLaborUnit: payload.priceLaborUnit,
  //       };

  //       component.setTotalPrice();

  //       expect(component.priceLaborQuantity.price.totalPrice).toEqual(payload.expectedTotalPrice);
  //     });

  //   it('should NOT calculate total price when totals calculations have been disabled', () => {
  //     const fixture = TestBed.createComponent(PriceAndLaborComponent);
  //     const component = fixture.componentInstance;
  //     component.isTotalsCalculationsEnabled = false;

  //     component.priceLaborQuantity = <any>{
  //       quantity: 10,
  //       labor: {},
  //       price: { price: 50, totalPrice: 100 },
  //       priceLaborUnit: 2,
  //     };
  //     fixture.detectChanges();

  //     component.setTotalPrice();

  //     expect(component.priceLaborQuantity.price.totalPrice).toEqual(100);
  //   });
  // });

  // describe('Total Labor Value', () => {
  //   using
  //     .cases(
  //       [{ labor: 40, priceLaborUnit: 5, expectedTotalLabor: 80 }],
  //       [{ labor: 0, priceLaborUnit: 1, expectedTotalLabor: 0 }],
  //       [{ labor: 30, priceLaborUnit: undefined, expectedTotalLabor: 0 }],
  //       [{ labor: 4.43, priceLaborUnit: 7, expectedTotalLabor: 6.329 }]
  //     )
  //     .it('should calculate total labor and set the new labor for priceLaborQuantity', (payload) => {
  //       const fixture = TestBed.createComponent(PriceAndLaborComponent);
  //       const component = fixture.componentInstance;

  //       component.priceLaborQuantity = {
  //         price: { price: 50, totalPrice: 20 },
  //         labor: { labor: payload.labor, totalLabor: 200 },
  //         quantity: 10,
  //         priceLaborUnit: payload.priceLaborUnit,
  //       };

  //       component.setTotalLabor();

  //       expect(component.priceLaborQuantity.labor.totalLabor).toEqual(payload.expectedTotalLabor);
  //     });

  //   it('should NOT calculate total labor when totals calculations have been disabled', () => {
  //     const fixture = TestBed.createComponent(PriceAndLaborComponent);
  //     const component = fixture.componentInstance;
  //     component.isTotalsCalculationsEnabled = false;

  //     component.priceLaborQuantity = <any>{
  //       quantity: 10,
  //       labor: { totalLabor: 100 },
  //       price: {},
  //     };
  //     fixture.detectChanges();

  //     component.setTotalLabor();

  //     expect(component.priceLaborQuantity.labor.totalLabor).toEqual(100);
  //   });
  // });

  it('should set priceLaborQuantity.price to 0 if the priceLaborQuantity.price is undefined', async () => {
    const fixture = TestBed.createComponent(PriceAndLaborComponent);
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
    const fixture = TestBed.createComponent(PriceAndLaborComponent);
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

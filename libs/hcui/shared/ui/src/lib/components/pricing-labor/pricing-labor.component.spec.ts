// import { SimpleChange } from '@angular/core';
// import { async, ComponentFixture, TestBed } from '@angular/core/testing';

// import { TakeoffPricingLaborComponent } from './takeoff-pricing-labor.component';

// describe('TakeoffPricingLaborComponent', () => {
//   let component: TakeoffPricingLaborComponent;
//   let fixture: ComponentFixture<TakeoffPricingLaborComponent>;

//   beforeEach(async(() => {
//     TestBed.configureTestingModule({
//       declarations: [TakeoffPricingLaborComponent]
//     }).compileComponents();
//   }));

//   beforeEach(() => {
//     fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     component = fixture.componentInstance;
//     component.priceLabor = {
//       price: { price: 12, priceLaborUnit: '100', totalPrice: 11111, quantity: 1 },
//       labor: { labor: 45, priceLaborUnit: 'Ft', totalLabor: 200, quantity: 1 }
//     };
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(component).toBeTruthy();
//   });

//   it('processLaborDataSource() should calculate totalLabor  based on formula (labor * quantity)/priceLaborUnit', () => {
//     const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     const component = fixture.componentInstance;
//     const laborDataSource = [
//       { labor: 10, priceLaborUnit: '1', totalLabor: 200, quantity: 1, priceLaborUnitDisplayValue: 1 }
//     ];

//     component.processLaborDataSource(laborDataSource);
//     expect(laborDataSource[0].totalLabor).toEqual(10);
//   });

//   it('processPriceDataSource() should calculate totalPrice  based on formula (price * quantity)/priceLaborUnit when priceLaborUnit is a number', () => {
//     const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     const component = fixture.componentInstance;
//     const priceDataSource = [
//       { price: 10, priceLaborUnit: '2', totalPrice: 200, quantity: 2, priceLaborUnitDisplayValue: 1 }
//     ];

//     component.processPriceDataSource(priceDataSource);
//     expect(priceDataSource[0].totalPrice).toEqual(10);
//   });

//   it('processPriceDataSource() should calculate totalPrice = price * quantity when priceLaborUnit is not numeric ', () => {
//     const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     const component = fixture.componentInstance;
//     const priceDataSource = [
//       { price: 10, priceLaborUnit: 'EACH', totalPrice: 200, quantity: 2, priceLaborUnitDisplayValue: 1 }
//     ];

//     component.processPriceDataSource(priceDataSource);
//     expect(priceDataSource[0].totalPrice).toEqual(20);
//   });

//   it('processLaborDataSource() should calculate totalLabor = price * quantity when priceLaborUnit is not numeric', () => {
//     const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     const component = fixture.componentInstance;
//     const laborDataSource = [
//       { labor: 10, priceLaborUnit: 'EACH', totalLabor: 200, quantity: 2, priceLaborUnitDisplayValue: 1 }
//     ];

//     component.processLaborDataSource(laborDataSource);
//     expect(laborDataSource[0].totalLabor).toEqual(20);
//   });

//   it('onPriceChanged() should call setValue() and emit the data', async () => {
//     const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     const component = fixture.componentInstance;

//     const data = { data: { price: 34.162, priceLaborUnit: '100', totalPrice: 3, quantity: 1 }, setValue: () => {} };
//     const data2 = { price: 123.162, priceLaborUnit: '100', totalPrice: 4, quantity: 1 };
//     const setSpy = spyOn(data, 'setValue');

//     component.onPriceChanged(data, data2);
//     fixture.detectChanges();

//     expect(setSpy).toHaveBeenCalledWith(data2);
//     component.priceDataEvent.subscribe(data => {
//       expect(data.price.price).toEqual(data2.price);
//     });
//   });

//   it('onLaborChanged() should call setValue() and emit  the data', async () => {
//     const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//     const component = fixture.componentInstance;

//     const data = { data: { labor: 136.162, priceLaborUnit: '10', totalLabor: 3, quantity: 1 }, setValue: () => {} };
//     const data2 = { labor: 34.162, priceLaborUnit: '100', totalLabor: 11111, quantity: 1 };
//     const setSpy = spyOn(data, 'setValue');

//     component.onLaborChanged(data, data2);
//     fixture.detectChanges();

//     expect(setSpy).toHaveBeenCalledWith(data2);
//     component.laborDataEvent.subscribe(data => {
//       expect(data.price.labor).toEqual(data2.labor);
//     });
//   });

//   // it('ngOnChanges() will rehydrate the model and recalculate the totals', async () => {
//   //   const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//   //   const component = fixture.componentInstance;
//   //   spyOn(component, 'ngOnInit').and.callThrough();

//   //   const updatedPriceLabor = {
//   //     price: { price: 12, priceLaborUnit: '100', totalPrice: 11111, quantity: 2 },
//   //     labor: { labor: 45, priceLaborUnit: 'Ft', totalLabor: 200, quantity: 2 }
//   //   };

//   //   component.ngOnChanges({
//   //     priceLabor: new SimpleChange(null, updatedPriceLabor, true)
//   //   });

//   //   fixture.detectChanges();
//   //   expect(component.priceLabor.price.quantity).toEqual(updatedPriceLabor.price.quantity);
//   //   expect(component.priceLabor.labor.quantity).toEqual(updatedPriceLabor.labor.quantity);
//   //   expect(component.ngOnInit).toHaveBeenCalled();
//   // });

//   // it('ngOnChanges() will not rehydrate the model and recalculate the totals if the change is not related to the laborPrice input', async () => {
//   //   const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//   //   const component = fixture.componentInstance;
//   //   spyOn(component, 'ngOnInit').and.callThrough();

//   //   const other = {};

//   //   component.ngOnChanges({
//   //     otherInput: new SimpleChange(null, other, true)
//   //   });

//   //   fixture.detectChanges();
//   //   expect(component.ngOnInit).not.toHaveBeenCalled();
//   // });

//   // it('ngOnChanges() will not rehydrate the model and recalculate the totals if the simple changes is undefined', async () => {
//   //   const fixture = TestBed.createComponent(TakeoffPricingLaborComponent);
//   //   const component = fixture.componentInstance;
//   //   spyOn(component, 'ngOnInit').and.callThrough();

//   //   component.ngOnChanges(undefined);

//   //   fixture.detectChanges();
//   //   expect(component.ngOnInit).not.toHaveBeenCalled();
//   // });
// });

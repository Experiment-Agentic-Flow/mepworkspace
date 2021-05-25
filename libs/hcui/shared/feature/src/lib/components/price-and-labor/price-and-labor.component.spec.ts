// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
// import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
// import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
// import { PriceAndLaborComponent } from './price-and-labor.component';
// import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
// import { NumberFormatPipe } from '../../pipes/number-format/number-format.pipe';
// import { Pipe, PipeTransform } from '@angular/core';
// import { By } from '@angular/platform-browser';
// import { using } from 'jasmine-test-cases';

// @Pipe({ name: 'numberFormat' })
// class NumberFormatPipeStub implements PipeTransform {
//   transform(value: string, ...args: any[]) {
//     value = value || '';
//     value = value.toString().replace(',', '');
//     return new Intl.NumberFormat('en-Us', {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     }).format(Number(value));
//   }
// }

// describe('PriceAndLaborComponent', () => {
//   let component: PriceAndLaborComponent;
//   let fixture: ComponentFixture<PriceAndLaborComponent>;
//   const formBuilder: FormBuilder = new FormBuilder();

//   beforeEach(
//     waitForAsync(() => {
//       TestBed.configureTestingModule({
//         declarations: [PriceAndLaborComponent, NumberFormatPipeStub],
//         providers: [
//           { provide: FormBuilder, useFactory: () => formBuilder },

//           { provide: NumberFormatPipe, useFactory: () => new NumberFormatPipeStub() },
//           { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
//         ],
//         imports: [
//           TranslocoTestingModule,
//           DevextremeTestDoublesModule,
//           TranslocoLocaleModule.init(),
//           ReactiveFormsModule,
//         ],
//       }).compileComponents();
//     })
//   );

//   beforeEach(() => {
//     fixture = TestBed.createComponent(PriceAndLaborComponent);
//     component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     expect(component).toBeTruthy();
//   });

//   it('should not emit a price labor quantity event when the price value changed is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: -1 } };

//     component.price.setValue(-1);
//     component.onPriceChanged(event);
//     expect(priceLaborQuantityEventSpy).not.toHaveBeenCalled();
//   });

//   it('should emit a price labor quantity event when the price value changed is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: 10 } };

//     component.onPriceChanged(event);

//     expect(priceLaborQuantityEventSpy).toHaveBeenCalled();
//   });

//   it('should blur and format the price cell when the price was changed and Enter was pressed', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     const event = { target: { value: 1200 }, type: 'keyup', key: 'Enter' };
//     const cell = fixture.debugElement.query(By.css('#priceId'));
//     cell.nativeElement.blur = jasmine.createSpy('blur');

//     component.onPriceChanged(event);

//     expect(cell.nativeElement.blur).toHaveBeenCalled();
//     expect(component.priceAndLaborForm.get('price').value).toBe('1,200.00');
//   });

//   it('should not emit a price labor quantity event when the labor value changed is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: -1 } };

//     component.labor.setValue(-1);
//     component.onLaborChanged(event);

//     expect(priceLaborQuantityEventSpy).not.toHaveBeenCalled();
//   });

//   it('should emit a price labor quantity event when the labor value changed is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: 10 } };

//     component.onLaborChanged(event);

//     expect(priceLaborQuantityEventSpy).toHaveBeenCalled();
//   });

//   it('should blur and format the labor cell when the labor was changed and Enter was pressed', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     const event = { target: { value: 1200 }, type: 'keyup', key: 'Enter' };
//     const cell = fixture.debugElement.query(By.css('#laborId'));
//     cell.nativeElement.blur = jasmine.createSpy('blur');

//     component.onLaborChanged(event);

//     expect(cell.nativeElement.blur).toHaveBeenCalled();
//     expect(component.priceAndLaborForm.get('labor').value).toBe('1,200.00');
//   });

//   it('should not emit a price labor quantity event when the price labor unit value changed is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: -1 } };

//     component.priceUnit.setValue(-1);
//     component.onPriceUnitChanged(event);

//     expect(priceLaborQuantityEventSpy).not.toHaveBeenCalled();
//   });

//   it('should set priceUnit cell to 0 if the user deletes the content of the cell', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isEditable = true;
//     fixture.detectChanges();

//     const event = { target: { value: '' } };

//     component.onPriceUnitChanged(event);

//     expect(component.priceAndLaborForm.get('priceUnit').value).toBe(0);
//   });

//   it('should emit a price labor quantity event when the price labor unit value changed is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: 10 } };

//     component.onPriceUnitChanged(event);

//     expect(priceLaborQuantityEventSpy).toHaveBeenCalled();
//   });

//   it('should blur the price/labor unit cell in Price table when the price/labor unit was changed and Enter was pressed', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     const event = { target: { value: 10 }, type: 'keyup', key: 'Enter' };
//     const cell = fixture.debugElement.query(By.css('#priceUnitId'));
//     cell.nativeElement.blur = jasmine.createSpy('blur');

//     component.onPriceUnitChanged(event);

//     expect(cell.nativeElement.blur).toHaveBeenCalled();
//   });

//   it('should not emit a price labor quantity event when the labor unit value changed is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: -1 } };

//     component.laborUnit.setValue(-1);
//     component.onLaborUnitChanged(event);

//     expect(priceLaborQuantityEventSpy).not.toHaveBeenCalled();
//   });

//   it('should emit a price labor quantity event when the labor unit value changed is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: 10 } };

//     component.onLaborUnitChanged(event);

//     expect(priceLaborQuantityEventSpy).toHaveBeenCalled();
//   });

//   it('should blur the price/labor unit cell in Labor table when the price/labor unit was changed and Enter was pressed', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     const event = { target: { value: 10 }, type: 'keyup', key: 'Enter' };
//     const cell = fixture.debugElement.query(By.css('#laborUnitId'));
//     cell.nativeElement.blur = jasmine.createSpy('blur');

//     component.onLaborUnitChanged(event);

//     expect(cell.nativeElement.blur).toHaveBeenCalled();
//   });

//   it('should set laborUnit cell to 0 if the user deletes the content of the cell', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isEditable = true;
//     fixture.detectChanges();

//     const event = { target: { value: '' } };

//     component.onLaborUnitChanged(event);

//     expect(component.priceAndLaborForm.get('laborUnit').value).toBe(0);
//   });

//   it('should not formated the price when the priceAndLaborForm is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: -1000 },
//       labor: { labor: 40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     component.onEndPriceEditing();

//     expect(component.priceAndLaborForm.valid).toBe(false);
//     expect(component.priceAndLaborForm.get('price').value).toBe(-1000);
//   });

//   it('should formated the price when the priceAndLaborForm is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1000 },
//       labor: { labor: 40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     component.onEndPriceEditing();

//     expect(component.priceAndLaborForm.valid).toBe(true);
//     expect(component.priceAndLaborForm.get('price').value).toBe('1,000.00');
//   });

//   it('should not formated the labor when the priceAndLaborForm is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1000 },
//       labor: { labor: -40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     component.onEndLaborEditing();

//     expect(component.priceAndLaborForm.valid).toBe(false);
//     expect(component.priceAndLaborForm.get('labor').value).toBe(-40);
//   });

//   it('should formated the labor when the priceAndLaborForm is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1000 },
//       labor: { labor: 1000, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     component.onEndLaborEditing();

//     expect(component.priceAndLaborForm.valid).toBe(true);
//     expect(component.priceAndLaborForm.get('labor').value).toBe('1,000.00');
//   });

//   it('should be focused the priceUnit cell when onEndPriceUnitEditing is triggered and priceAndLaborForm is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: -1000 },
//       labor: { labor: 40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceUnitId = fixture.debugElement.query(By.css('#priceUnitId'));
//     priceUnitId.nativeElement.focus = jasmine.createSpy('focus');

//     fixture.componentInstance.onEndPriceUnitEditing();

//     expect(priceUnitId.nativeElement.focus).toHaveBeenCalled();
//   });

//   it('should be not focused the priceUnit cell when onEndPriceUnitEditing is triggered and priceAndLaborForm is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1000 },
//       labor: { labor: 40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceUnitId = fixture.debugElement.query(By.css('#priceUnitId'));
//     priceUnitId.nativeElement.focus = jasmine.createSpy('focus');

//     fixture.componentInstance.onEndPriceUnitEditing();

//     expect(priceUnitId.nativeElement.focus).not.toHaveBeenCalled();
//   });

//   it('should be focused the laborUnit cell when onEndPriceLaborUnitEditing is triggered and priceAndLaborForm is not valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1000 },
//       labor: { labor: -40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceUnitId = fixture.debugElement.query(By.css('#laborUnitId'));
//     priceUnitId.nativeElement.focus = jasmine.createSpy('focus');

//     fixture.componentInstance.onEndLaborUnitEditing();

//     expect(priceUnitId.nativeElement.focus).toHaveBeenCalled();
//   });

//   it('should be not focused the laborUnit cell when onEndPriceLaborUnitEditing is triggered and priceAndLaborForm is valid', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1000 },
//       labor: { labor: 40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceUnitId = fixture.debugElement.query(By.css('#laborUnitId'));
//     priceUnitId.nativeElement.focus = jasmine.createSpy('focus');

//     fixture.componentInstance.onEndLaborUnitEditing();

//     expect(priceUnitId.nativeElement.focus).not.toHaveBeenCalled();
//   });

//   it('should set priceLaborQuantity.price to 0 if the priceLaborQuantity.price is undefined', async () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: undefined },
//       labor: { labor: 40, totalLabor: 80 },
//       quantity: 10,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;
//     fixture.detectChanges();
//     expect(component.priceLabor.price.price).toEqual(0);
//   });

//   it('should set priceLaborQuantity.labor to 0 if the priceLaborQuantity.labor is undefined', async () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: undefined },
//       labor: { labor: undefined },
//       priceLaborUnit: 0,
//       quantity: 0,
//     };

//     fixture.detectChanges();
//     expect(component.priceLabor.labor.labor).toEqual(0);
//   });

//   it('should return undefined if the form does not have a priceUnit key', () => {
//     component.priceAndLaborForm = formBuilder.group({});

//     expect(component.priceUnit).toEqual(undefined);
//   });

//   it('should return undefined if the form does not have a laborUnit key', () => {
//     component.priceAndLaborForm = formBuilder.group({});

//     expect(component.laborUnit).toEqual(undefined);
//   });

//   it('should return undefined if the form does not have a price key', () => {
//     component.priceAndLaborForm = formBuilder.group({});

//     expect(component.price).toEqual(undefined);
//   });

//   it('should return undefined if the form does not have a labor key', () => {
//     component.priceAndLaborForm = formBuilder.group({});

//     expect(component.labor).toEqual(undefined);
//   });

//   it('should update form controls values when updateForm is called', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = true;
//     component.isEditable = true;

//     fixture.detectChanges();

//     component.priceLaborQuantity = {
//       price: { price: 1200, totalPrice: 11111 },
//       labor: { labor: 6000, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };

//     component.updateForm();

//     expect(component.priceAndLaborForm.get('price').value).toBe('1,200.00');
//     expect(component.priceAndLaborForm.get('labor').value).toBe('6,000.00');
//     expect(component.priceAndLaborForm.get('priceUnit').value).toBe(1);
//     expect(component.priceAndLaborForm.get('laborUnit').value).toBe(1);
//   });

//   it('should not emit a price labor quantity event when isTotalsCalculationsEnabled is false', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 12, totalPrice: 11111 },
//       labor: { labor: 45, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = false;
//     component.isEditable = true;
//     fixture.detectChanges();

//     const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
//     const event = { target: { value: 1 } };

//     component.price.setValue(1);
//     component.onPriceChanged(event);
//     expect(priceLaborQuantityEventSpy).not.toHaveBeenCalled();
//   });

//   it('should format cell value before onStartEditing is called', () => {
//     const fixture = TestBed.createComponent(PriceAndLaborComponent);
//     const component = fixture.componentInstance;
//     component.priceLaborQuantity = {
//       price: { price: 1200, totalPrice: 11111 },
//       labor: { labor: 4500, totalLabor: 200 },
//       quantity: 1,
//       priceLaborUnit: 1,
//     };
//     component.isTotalsCalculationsEnabled = false;
//     component.isEditable = false;
//     fixture.detectChanges();

//     component.onStartEditing('price');
//     expect(component.priceAndLaborForm.get('price').value).toBe('1,200.00');
//   });

//   using
//     .cases(
//       [{ labor: 123.55, key: '5', maxlength: '13' }],
//       [{ labor: 123, key: '.', maxlength: '13' }],
//       [{ labor: 123, key: '5', maxlength: '10' }]
//     )
//     .it('should set maxlength attribute for Labor cell to different values', (configuration) => {
//       const fixture = TestBed.createComponent(PriceAndLaborComponent);
//       const component = fixture.componentInstance;
//       const event = { key: configuration.key };
//       component.priceLaborQuantity = {
//         price: { price: 1200, totalPrice: 11111 },
//         labor: { labor: 4500, totalLabor: 200 },
//         quantity: 1,
//         priceLaborUnit: 1,
//       };
//       fixture.detectChanges();

//       component.priceAndLaborForm.get('labor').setValue(configuration.labor);

//       component.onKeyPress(event);

//       const laborCellAttribute = fixture.debugElement.query(By.css('#laborId')).nativeElement.getAttribute('maxlength');
//       expect(laborCellAttribute).toEqual(configuration.maxlength);
//     });
// });

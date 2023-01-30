import { PriceLaborPayload } from './../../models/price-labor-payload';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PriceAndLaborComponent } from './price-and-labor.component';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';
import { SharedFeatureConfig } from '../../config/shared-feature.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PriceLaborService } from '../../services/price-labor.service';
import { of } from 'rxjs';

describe('PriceAndLaborComponent', () => {
  let component: PriceAndLaborComponent;
  let fixture: ComponentFixture<PriceAndLaborComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const priceLaborServiceStub = <any>{
    calculateTotalPriceLabor(payload: PriceLaborPayload) {},
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [PriceAndLaborComponent],
        providers: [
          { provide: FormBuilder, useFactory: () => formBuilder },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: SharedFeatureConfig, useValue: {} },
          { provide: PriceLaborService, useFactory: () => priceLaborServiceStub },
        ],
        imports: [
          TranslocoTestingModule,
          DevextremeTestDoublesModule,
          TranslocoLocaleModule.forRoot(),
          ReactiveFormsModule,
          HttpClientTestingModule,
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(PriceAndLaborComponent);
    component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 12, totalPrice: 11111 },
      labor: { labor: 45, totalLabor: 200 },
      priceUnit: 1,
      laborUnit: 1,
      quantity: 1,
      priceLaborUnit: 1,
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PriceAndLaborComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('onPriceOrLaborChanged', () => {
    it('should call calculateTotals when the price value changed is valid', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 11111 },
        labor: { labor: 20, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 2,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = true;
      component.isEditable = true;
      fixture.detectChanges();

      const event = { target: { value: 10 } };

      const priceLaborService: PriceLaborService = TestBed.inject(PriceLaborService);
      const calculateTotalPriceLaborSpy = spyOn(priceLaborService, 'calculateTotalPriceLabor').and.returnValue(
        of({ totalPrice: 20, totalLabor: 40 })
      );

      component.onPriceOrLaborChanged('price', 10, 20, event);

      expect(calculateTotalPriceLaborSpy).toHaveBeenCalled();
    });

    using
      .cases(
        [{ formField: 'price', formattedValue: '10.00', id: '#priceId' }],
        [{ formField: 'labor', formattedValue: '20.000', id: '#laborId' }]
      )
      .it('should blur and format cells when the price or labor was changed and Enter was pressed', (configuration) => {
        const fixture = TestBed.createComponent(PriceAndLaborComponent);
        const component = fixture.componentInstance;
        component.priceLaborQuantity = {
          price: { price: 10, totalPrice: 11111 },
          labor: { labor: 20, totalLabor: 200 },
          priceUnit: 1,
          laborUnit: 1,
          quantity: 2,
          priceLaborUnit: 1,
        };
        component.isTotalsCalculationsEnabled = true;
        component.isEditable = true;
        fixture.detectChanges();
        const event = { type: 'keyup', key: 'Enter' };
        const cell = fixture.debugElement.query(By.css(configuration.id));
        cell.nativeElement.blur = jasmine.createSpy('blur');

        const priceLaborService: PriceLaborService = TestBed.inject(PriceLaborService);
        const calculateTotalPriceLaborSpy = spyOn(priceLaborService, 'calculateTotalPriceLabor').and.returnValue(
          of({ totalPrice: 20, totalLabor: 40 })
        );

        component.onPriceOrLaborChanged(
          configuration.formField,
          component.priceLaborQuantity.price.price,
          component.priceLaborQuantity.labor.labor,
          event
        );

        expect(cell.nativeElement.blur).toHaveBeenCalled();
        expect(component.priceAndLaborForm.get(configuration.formField).value).toBe(configuration.formattedValue);
        expect(calculateTotalPriceLaborSpy).toHaveBeenCalled();
      });
  });

  describe('onPriceUnitOrLaborUnitChanged', () => {
    it('should call calculateTotals when the price labor unit value changed is valid', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 11111 },
        labor: { labor: 20, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 2,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = true;
      component.isEditable = true;
      fixture.detectChanges();

      const event = { target: { value: 10 } };
      const priceLaborService: PriceLaborService = TestBed.inject(PriceLaborService);
      const calculateTotalPriceLaborSpy = spyOn(priceLaborService, 'calculateTotalPriceLabor').and.returnValue(
        of({ totalPrice: 20, totalLabor: 40 })
      );

      component.onPriceUnitOrLaborUnitChanged('priceUnit', event);

      expect(calculateTotalPriceLaborSpy).toHaveBeenCalled();
    });

    using
      .cases({ formField: 'priceUnit' }, { formField: 'laborUnit' })
      .it(
        'should set priceUnit or laborUnit cell to 0 if the user deletes the content of the cell',
        (configuration) => {
          const fixture = TestBed.createComponent(PriceAndLaborComponent);
          const component = fixture.componentInstance;
          component.priceLaborQuantity = {
            price: { price: 12, totalPrice: 11111 },
            labor: { labor: 45, totalLabor: 200 },
            priceUnit: 1,
            laborUnit: 1,
            quantity: 1,
            priceLaborUnit: 1,
          };
          component.isEditable = true;
          fixture.detectChanges();

          const event = { target: { value: '' } };

          component.onPriceUnitOrLaborUnitChanged(configuration.formField, event);

          expect(component.priceAndLaborForm.get(configuration.formField).value).toBe(0);
        }
      );

    using
      .cases(
        [{ elementId: '#priceUnitId', formField: 'priceUnit' }],
        [{ elementId: '#laborUnitId', formField: 'laborUnit' }]
      )
      .it(
        'should blur the price/labor unit cell in Price table when the price/labor unit was changed and Enter was pressed',
        (configuration) => {
          const fixture = TestBed.createComponent(PriceAndLaborComponent);
          const component = fixture.componentInstance;
          component.priceLaborQuantity = {
            price: { price: 10, totalPrice: 11111 },
            labor: { labor: 20, totalLabor: 200 },
            priceUnit: 1,
            laborUnit: 1,
            quantity: 2,
            priceLaborUnit: 1,
          };
          component.isTotalsCalculationsEnabled = true;
          component.isEditable = true;
          fixture.detectChanges();

          const priceLaborService: PriceLaborService = TestBed.inject(PriceLaborService);
          const calculateTotalPriceLaborSpy = spyOn(priceLaborService, 'calculateTotalPriceLabor').and.returnValue(
            of({ totalPrice: 20, totalLabor: 40 })
          );

          const event = { target: { value: 10 }, type: 'keyup', key: 'Enter' };
          const cell = fixture.debugElement.query(By.css(configuration.elementId));
          cell.nativeElement.blur = jasmine.createSpy('blur');

          component.onPriceUnitOrLaborUnitChanged(configuration.formField, event);

          expect(cell.nativeElement.blur).toHaveBeenCalled();
          expect(calculateTotalPriceLaborSpy).toHaveBeenCalled();
        }
      );
  });

  describe('Cell format', () => {
    using
      .cases(
        [{ formField: 'price', expectedValue: -1000, cellValue: -1000, fractionDigits: 2 }],
        [{ formField: 'labor', expectedValue: -40, cellValue: -40, fractionDigits: 3 }]
      )
      .it('should not formated the price when the priceAndLaborForm is not valid', (configuration) => {
        const fixture = TestBed.createComponent(PriceAndLaborComponent);
        const component = fixture.componentInstance;
        component.priceLaborQuantity = {
          price: { price: configuration.cellValue },
          labor: { labor: configuration.cellValue },
          priceUnit: 1,
          laborUnit: 1,
          quantity: 10,
          priceLaborUnit: 1,
        };
        component.isTotalsCalculationsEnabled = true;
        component.isEditable = true;
        fixture.detectChanges();
        component.onEndPriceOrLaborEditing(
          configuration.formField,
          configuration.cellValue,
          configuration.fractionDigits
        );

        expect(component.priceAndLaborForm.valid).toBe(false);
        expect(component.priceAndLaborForm.get(configuration.formField).value).toBe(configuration.expectedValue);
      });

    using
      .cases(
        [{ formField: 'price', expectedValue: '1,000.00', cellValue: 1000, fractionDigits: 2 }],
        [{ formField: 'labor', expectedValue: '1,200.000', cellValue: 1200, fractionDigits: 3 }]
      )
      .it(
        'should formated the price or labor fields when onEndPriceOrLaborEditing is called and priceAndLaborForm is valid',
        (configuration) => {
          const fixture = TestBed.createComponent(PriceAndLaborComponent);
          const component = fixture.componentInstance;
          component.priceLaborQuantity = {
            price: { price: configuration.cellValue },
            labor: { labor: configuration.cellValue },
            priceUnit: 1,
            laborUnit: 1,
            quantity: 10,
            priceLaborUnit: 1,
          };
          component.isTotalsCalculationsEnabled = true;
          component.isEditable = true;
          fixture.detectChanges();
          component.onEndPriceOrLaborEditing(
            configuration.formField,
            configuration.cellValue,
            configuration.fractionDigits
          );

          expect(component.priceAndLaborForm.valid).toBe(true);
          expect(component.priceAndLaborForm.get(configuration.formField).value).toBe(configuration.expectedValue);
        }
      );

    it('should not format cell value when onStartEditing is called and isEditable is false', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 1200, totalPrice: 11111 },
        labor: { labor: 4500, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 1,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = true;
      component.isEditable = false;
      fixture.detectChanges();

      const setValueSpy = spyOn(component.priceAndLaborForm.get('price'), 'setValue');

      component.onStartEditing('price');
      expect(setValueSpy).not.toHaveBeenCalled();
    });
  });

  describe('Cell focus', () => {
    using
      .cases(
        [{ elementId: '#priceUnitId', formField: 'priceUnit' }],
        [{ elementId: '#laborUnitId', formField: 'laborUnit' }]
      )
      .it(
        'should focus the priceUnit or laborUnit cell when onEndPriceUnitOrLaborUnitEditing is triggered and priceAndLaborForm is not valid',
        (configuration) => {
          const fixture = TestBed.createComponent(PriceAndLaborComponent);
          const component = fixture.componentInstance;
          component.priceLaborQuantity = {
            price: { price: -1000 },
            labor: { labor: 40, totalLabor: 80 },
            priceUnit: 1,
            laborUnit: 1,
            quantity: 10,
            priceLaborUnit: 1,
          };
          component.isTotalsCalculationsEnabled = true;
          component.isEditable = true;
          fixture.detectChanges();

          const element = fixture.debugElement.query(By.css(configuration.elementId));
          element.nativeElement.focus = jasmine.createSpy('focus');

          fixture.componentInstance.onEndPriceUnitOrLaborUnitEditing(configuration.formField);

          expect(element.nativeElement.focus).toHaveBeenCalled();
        }
      );

    using
      .cases(
        [{ elementId: '#priceUnitId', formField: 'priceUnit' }],
        [{ elementId: '#laborUnitId', formField: 'laborUnit' }]
      )
      .it(
        'should not focus the priceUnit or laborUnit cell when onEndPriceUnitOrLaborUnitEditing is triggered and priceAndLaborForm is valid',
        (configuration) => {
          const fixture = TestBed.createComponent(PriceAndLaborComponent);
          const component = fixture.componentInstance;
          component.priceLaborQuantity = {
            price: { price: 1000 },
            labor: { labor: 40, totalLabor: 80 },
            priceUnit: 1,
            laborUnit: 1,
            quantity: 10,
            priceLaborUnit: 1,
          };
          component.isTotalsCalculationsEnabled = true;
          component.isEditable = true;
          fixture.detectChanges();

          const element = fixture.debugElement.query(By.css(configuration.elementId));
          element.nativeElement.focus = jasmine.createSpy('focus');

          fixture.componentInstance.onEndPriceUnitOrLaborUnitEditing(configuration.formField);

          expect(element.nativeElement.focus).not.toHaveBeenCalled();
        }
      );

    using
      .cases([{ formField: 'price', id: '#priceId' }], [{ formField: 'labor', id: '#laborId' }])
      .it('should focus cells when the price or labor value changed and the form is not valid', (configuration) => {
        const fixture = TestBed.createComponent(PriceAndLaborComponent);
        const component = fixture.componentInstance;
        component.priceLaborQuantity = {
          price: { price: -12, totalPrice: 11111 },
          labor: { labor: 45, totalLabor: 200 },
          priceUnit: 1,
          laborUnit: 1,
          quantity: 1,
          priceLaborUnit: 1,
        };
        component.isTotalsCalculationsEnabled = true;
        component.isEditable = true;
        fixture.detectChanges();
        const event = { type: 'keyup', key: 'Enter' };
        const cell = fixture.debugElement.query(By.css(configuration.id));
        cell.nativeElement.focus = jasmine.createSpy('focus');

        component.onPriceOrLaborChanged(configuration.formField, 1200, 4000, event);

        expect(cell.nativeElement.focus).toHaveBeenCalled();
      });
  });

  describe('Price and Labor Form', () => {
    it('should return undefined if the form does not have a priceUnit key', () => {
      component.priceAndLaborForm = formBuilder.group({});

      expect(component.priceUnit).toEqual(undefined);
    });

    it('should return undefined if the form does not have a laborUnit key', () => {
      component.priceAndLaborForm = formBuilder.group({});

      expect(component.laborUnit).toEqual(undefined);
    });

    it('should return undefined if the form does not have a price key', () => {
      component.priceAndLaborForm = formBuilder.group({});

      expect(component.price).toEqual(undefined);
    });

    it('should return undefined if the form does not have a labor key', () => {
      component.priceAndLaborForm = formBuilder.group({});

      expect(component.labor).toEqual(undefined);
    });

    it('should return undefined if the form is undefined', () => {
      component.priceAndLaborForm = undefined;

      expect(component.priceUnit).toEqual(undefined);
      expect(component.laborUnit).toEqual(undefined);
      expect(component.price).toEqual(undefined);
      expect(component.labor).toEqual(undefined);
    });

    it('should update form controls values when updateForm is called', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 12, totalPrice: 11111 },
        labor: { labor: 45, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 1,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = true;
      component.isEditable = true;

      fixture.detectChanges();

      component.priceLaborQuantity = {
        price: { price: 1200, totalPrice: 11111 },
        labor: { labor: 6000, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 1,
        priceLaborUnit: 1,
      };

      component.updateForm();

      expect(component.priceAndLaborForm.get('price').value).toBe('1,200.00');
      expect(component.priceAndLaborForm.get('labor').value).toBe('6,000.000');
      expect(component.priceAndLaborForm.get('priceUnit').value).toBe(1);
      expect(component.priceAndLaborForm.get('laborUnit').value).toBe(1);
    });

    it('should not update form if form is undefined', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 1200, totalPrice: 11111 },
        labor: { labor: 4500, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 1,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = true;
      component.isEditable = false;
      fixture.detectChanges();

      component.priceAndLaborForm = undefined;

      component.updateForm();

      const localizationSpy = spyOn(component, 'getLocalizedValue');

      expect(localizationSpy).not.toHaveBeenCalled();
    });
  });

  describe('PriceLaborQuantity Event', () => {
    it('should not emit a price labor quantity event when isTotalsCalculationsEnabled is false', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 12, totalPrice: 11111 },
        labor: { labor: 45, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 1,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = false;
      component.isEditable = true;
      fixture.detectChanges();

      const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');

      component.calculateTotals(
        component.priceLaborQuantity.price.price,
        component.priceLaborQuantity.labor.labor,
        component.priceLaborQuantity.quantity,
        component.priceLaborQuantity.priceLaborUnit
      );
      expect(priceLaborQuantityEventSpy).not.toHaveBeenCalled();
    });

    it('should emit a price labor quantity event and set total values for priceLaborQuantity when isTotalsCalculationsEnabled is true', () => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      component.priceLaborQuantity = {
        price: { price: 10, totalPrice: 11111 },
        labor: { labor: 20, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 2,
        priceLaborUnit: 1,
      };
      component.isTotalsCalculationsEnabled = true;
      component.isEditable = true;
      fixture.detectChanges();

      const priceLaborQuantityEventSpy = spyOn(component.priceLaborQuantityEvent, 'emit');
      const priceLaborService: PriceLaborService = TestBed.inject(PriceLaborService);
      const calculateTotalPriceLaborSpy = spyOn(priceLaborService, 'calculateTotalPriceLabor').and.returnValue(
        of({ totalPrice: 20, totalLabor: 40 })
      );
      const expectedTotalPrice = 20;
      const expectedTotalLabor = 40;

      component.calculateTotals(
        component.priceLaborQuantity.price.price,
        component.priceLaborQuantity.labor.labor,
        component.priceLaborQuantity.quantity,
        component.priceLaborQuantity.priceLaborUnit
      );

      expect(component.priceLaborQuantity.price.totalPrice).toEqual(expectedTotalPrice);
      expect(component.priceLaborQuantity.labor.totalLabor).toEqual(expectedTotalLabor);
      expect(priceLaborQuantityEventSpy).toHaveBeenCalled();
      expect(calculateTotalPriceLaborSpy).toHaveBeenCalled();
    });
  });

  using
    .cases(
      [{ labor: 123.55, key: '5', maxlength: '13' }],
      [{ labor: 123, key: '.', maxlength: '13' }],
      [{ labor: 123, key: '5', maxlength: '10' }]
    )
    .it('should set maxlength attribute for Labor cell to different values', (configuration) => {
      const fixture = TestBed.createComponent(PriceAndLaborComponent);
      const component = fixture.componentInstance;
      const event = { key: configuration.key };
      component.priceLaborQuantity = {
        price: { price: 1200, totalPrice: 11111 },
        labor: { labor: 4500, totalLabor: 200 },
        priceUnit: 1,
        laborUnit: 1,
        quantity: 1,
        priceLaborUnit: 1,
      };
      fixture.detectChanges();

      component.priceAndLaborForm.get('labor').setValue(configuration.labor);

      component.onKeyPress(event);

      const laborCellAttribute = fixture.debugElement.query(By.css('#laborId')).nativeElement.getAttribute('maxlength');
      expect(laborCellAttribute).toEqual(configuration.maxlength);
    });

  it('should update form and calculate totals on ngOnChanges()', () => {
    const fixture = TestBed.createComponent(PriceAndLaborComponent);
    const component = fixture.componentInstance;
    component.priceLaborQuantity = {
      price: { price: 1200, totalPrice: 11111 },
      labor: { labor: 4500, totalLabor: 200 },
      priceUnit: 1,
      laborUnit: 1,
      quantity: 1,
      priceLaborUnit: 1,
    };
    component.isTotalsCalculationsEnabled = true;
    component.isEditable = false;
    fixture.detectChanges();

    const updateFormSpy = spyOn(component, 'updateForm');
    const calculateTotalsSpy = spyOn(component, 'calculateTotals');

    component.ngOnChanges();

    expect(updateFormSpy).toHaveBeenCalled();
    expect(calculateTotalsSpy).toHaveBeenCalled();
  });

  it('should set priceLaborQuantity.labor to 0 if the priceLaborQuantity.labor is undefined', async () => {
    const fixture = TestBed.createComponent(PriceAndLaborComponent);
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
    expect(component.priceLaborQuantity.labor.labor).toEqual(0);
  });
});

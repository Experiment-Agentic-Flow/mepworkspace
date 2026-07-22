import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';
import { TakeoffPricingComponent } from './takeoff-pricing.component';

describe('TakeoffPricingComponent', () => {
  let component: TakeoffPricingComponent;
  let fixture: ComponentFixture<TakeoffPricingComponent>;

  const takeoffPricingSubject = new BehaviorSubject({
    price: 38.79,
    priceQuantity: 9,
    priceTotal: 78.45,
  });

  beforeEach(async () => {
    const takeoffPricingFacade = MockService(TakeoffPricingFacade, {
      takeoffPricing$: takeoffPricingSubject.asObservable(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [TakeoffPricingComponent, MockComponent(MEPGridComponent)],
      providers: [
        TakeoffPricingGridColumnDefinition,
        { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(TakeoffPricingComponent, {
        set: {
          providers: [
            {
              provide: TakeoffPricingFacade,
              useFactory: () => takeoffPricingFacade,
            },
          ],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TakeoffPricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data depending on the currency string', () => {
      initComponent();
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          allowColumnReordering: false,
          allowColumnResizing: true,
          editing: expect.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([{ price: 38.79, priceQuantity: 9, priceTotal: 78.45 }]);
    });

    it('should set the column definition data depending on the isEditable', () => {
      initComponent();
      component.isEditable = true;
      component.takeoffForm = new FormGroup([]);
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: true,
          caption: 'coreTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: true,
          caption: 'coreTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );
    });

    it('should reload the datasource when pricing is updated and refresh the grid', () => {
      initComponent();
      component.currency = 'USD';

      component.ngOnInit();
      fixture.detectChanges();
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jest.fn(),
          },
        },
      };

      takeoffPricingSubject.next({
        price: 10,
        priceQuantity: 5,
        priceTotal: 20,
      });

      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual([{ price: 10, priceQuantity: 5, priceTotal: 20 }]);
    });

    it('should hide the priceQuantity column and change column sizes if showPricingQuantity is false', () => {
      initComponent();
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });
      component.showPriceQuantity = false;

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.price  ($)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
          width: '50%',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([{ price: 38.79, priceQuantity: 9, priceTotal: 78.45 }]);
    });

    it('should update the priceColumn caption if priceColumnCaption has a value', () => {
      initComponent();
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });
      component.priceColumnCaption = 'new caption';

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          caption: 'new caption  ($)',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([{ price: 38.79, priceQuantity: 9, priceTotal: 78.45 }]);
    });

    it('should add pricingForm to the takeoffForm and add validator function to the pricingForm if isEditable is true', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const validatorSpy = jest.spyOn(component.takeoffForm.controls.takeoffPricing, 'addValidators');

      component.ngOnInit();

      expect(validatorSpy).toHaveBeenCalled();
    });

    it('onEditorPreparing event handler should be set', () => {
      initComponent();

      expect(component.gridOptions.onEditorPreparing).toBeDefined();
    });
  });

  describe('validate', () => {
    it('should validate input in the grid and return invalid result if the input is incorrect', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const onRowValidatingEvent = { isValid: false };
      component.onRowValidating(onRowValidatingEvent);

      const validationResult = component.validate();

      expect(validationResult).toEqual({ invalid: true });
    });

    it('should validate input in the grid and return null if the input is correct', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const onRowValidatingEvent = { isValid: true };
      component.onRowValidating(onRowValidatingEvent);

      const validationResult = component.validate();

      expect(validationResult).toBeNull();
    });
  });

  describe('onRowUpdating', () => {
    it('should call priceClear of TakeoffPricingFacade when the price cell has been deleted', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      jest.spyOn(takeoffPricingFacade, 'priceCleared');

      initComponent();

      const onEditingEvent = { column: { dataField: 'price' } };
      const onRowUpdatingEvent = { newData: { price: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceCleared).toHaveBeenCalledWith();
    });

    it('should call updatePrice of TakeoffPricingFacade when the price cell has been updated', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      jest.spyOn(takeoffPricingFacade, 'priceUpdated');

      initComponent();

      const onEditingEvent = { column: { dataField: 'price' } };
      const onRowUpdatingEvent = { newData: { price: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceUpdated).toHaveBeenCalledWith(5);
    });

    it('should call clearPriceQuantity of TakeoffPricingFacade when the priceQuantity cell has been deleted', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      jest.spyOn(takeoffPricingFacade, 'priceQuantityCleared');

      initComponent();

      const onEditingEvent = { column: { dataField: 'priceQuantity' } };
      const onRowUpdatingEvent = { newData: { priceQuantity: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceQuantityCleared).toHaveBeenCalledWith();
    });

    it('should call updatePriceQuantity of TakeoffPricingFacade when the priceQuantity cell has been updated', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      jest.spyOn(takeoffPricingFacade, 'priceQuantityUpdated');

      initComponent();

      const onEditingEvent = { column: { dataField: 'priceQuantity' } };
      const onRowUpdatingEvent = { newData: { priceQuantity: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceQuantityUpdated).toHaveBeenCalledWith(5);
    });
  });

  describe('onRowValidating', () => {
    it('should call updateValueAndValidity for the nested pricing form of the takeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const updateValueAndValiditySpy = jest.spyOn(
        component.takeoffForm.controls.takeoffPricing,
        'updateValueAndValidity'
      );

      const onRowValidatingEvent = { isValid: false };
      component.onRowValidating(onRowValidatingEvent);

      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    it('should call updateValueAndValidity for the pricing form of the takeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const updateValueAndValiditySpy = jest.spyOn(
        component.takeoffForm.controls.takeoffPricing,
        'updateValueAndValidity'
      );

      const onKeyDownEvent = { event: { key: 'Escape' } };
      component.onKeyDown(onKeyDownEvent);

      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    it('should set the onFocusOut event handler when the editor parentType is a dataRow', () => {
      initComponent();
      const event = {
        parentType: 'dataRow',
        editorOptions: { onFocusOut: undefined },
      };

      component.onEditorPreparing(event);
      expect(event.editorOptions.onFocusOut).toBeDefined();
    });

    [true, false].forEach((testValue) => {
      it(`should${testValue ? ' ' : ' not '}call saveEditData when component hasEditData`, () => {
        initComponent();
        const event = {
          parentType: 'dataRow',
          editorOptions: { onFocusOut: jest.fn() },
          component: {
            hasEditData: () => {
              return testValue;
            },
            saveEditData: jest.fn(),
          },
        };

        component.onEditorPreparing(event);
        event.editorOptions.onFocusOut({});
        testValue
          ? expect(event.component.saveEditData).toHaveBeenCalled()
          : expect(event.component.saveEditData).not.toHaveBeenCalled();
      });
    });
  });
});

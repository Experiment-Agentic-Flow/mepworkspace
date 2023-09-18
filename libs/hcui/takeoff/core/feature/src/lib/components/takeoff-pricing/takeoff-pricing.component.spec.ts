import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  MEPGridComponent,
  MepGridItemsUpdateMonitor,
  UPDATE_STATUS,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';
import { TakeoffPricingComponent } from './takeoff-pricing.component';

describe('TakeoffPricingComponent', () => {
  let component: TakeoffPricingComponent;
  let fixture: ComponentFixture<TakeoffPricingComponent>;
  let gridItemsUpdateMonitor: MepGridItemsUpdateMonitor;

  const columnDefinitionsStub = {
    price: {},
    priceQuantity: {
      caption: '',
    },
    priceTotal: {},
  };

  const takeoffPricingSubject = new BehaviorSubject({
    price: 38.79,
    priceQuantity: 9,
    priceTotal: 78.45,
  });

  beforeEach(waitForAsync(() => {
    const takeoffPricingFacade = MockService(TakeoffPricingFacade, {
      takeoffPricing$: takeoffPricingSubject.asObservable(),
    });
    gridItemsUpdateMonitor = MockService(MepGridItemsUpdateMonitor);
    spyOnAllFunctions(gridItemsUpdateMonitor);
    gridItemsUpdateMonitor.updateStatusItemsGrid$ = of();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FormsModule, ReactiveFormsModule],
      declarations: [TakeoffPricingComponent, MockComponent(MEPGridComponent)],
      providers: [
        TakeoffPricingGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
        { provide: MepGridItemsUpdateMonitor, useValue: gridItemsUpdateMonitor },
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
  }));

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
        jasmine.objectContaining({
          allowColumnReordering: false,
          allowColumnResizing: true,
          editing: jasmine.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.coreTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.coreTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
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
        jasmine.objectContaining({
          allowEditing: true,
          caption: 'en.coreTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          caption: 'en.coreTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );
    });

    it('should reload the datasource when pricing is updated', () => {
      initComponent();
      component.currency = 'USD';

      component.ngOnInit();

      takeoffPricingSubject.next({
        price: 10,
        priceQuantity: 5,
        priceTotal: 20,
      });

      expect(component.gridOptions.dataSource).toEqual([{ price: 10, priceQuantity: 5, priceTotal: 20 }]);
    });

    it('should hide the priceQuantity column and change column sizes if showPricingQuantity is false', () => {
      initComponent();
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });
      component.showPriceQuantity = false;

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.coreTakeoffFeature.takeoffPricing.price  ($)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.coreTakeoffFeature.takeoffPricing.totalPrice  ($)',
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
        jasmine.objectContaining({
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
      const validatorSpy = spyOn(component.takeoffForm.controls.takeoffPricing, 'addValidators');

      component.ngOnInit();

      expect(validatorSpy).toHaveBeenCalled();
    });

    it('should call updateMepGridItemData on UPDATE_STATUS.updateNeeded', () => {
      gridItemsUpdateMonitor.updateStatusItemsGrid$ = of(UPDATE_STATUS.updateNeeded);
      initComponent();
      component.onEditingStart({ column: { dataField: '' } });

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          saveEditData: () => {},
          hasEditData: () => false,
        },
      };
      component.ngOnInit();

      expect(gridItemsUpdateMonitor.updateMepGridItemData).toHaveBeenCalledTimes(1);
    });

    it('should not call updateMepGridItemData on UPDATE_STATUS.updateNeeded when not in edit mode', () => {
      gridItemsUpdateMonitor.updateStatusItemsGrid$ = of(UPDATE_STATUS.updateNeeded);
      initComponent();

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          saveEditData: () => {},
          hasEditData: () => false,
        },
      };
      component.ngOnInit();

      expect(gridItemsUpdateMonitor.updateMepGridItemData).not.toHaveBeenCalled();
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
      spyOn(takeoffPricingFacade, 'priceCleared');

      initComponent();

      const onEditingEvent = { column: { dataField: 'price' } };
      const onRowUpdatingEvent = { newData: { price: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceCleared).toHaveBeenCalledWith();
    });

    it('should call updatePrice of TakeoffPricingFacade when the price cell has been updated', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'priceUpdated');

      initComponent();

      const onEditingEvent = { column: { dataField: 'price' } };
      const onRowUpdatingEvent = { newData: { price: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceUpdated).toHaveBeenCalledWith(5);
    });

    it('should call clearPriceQuantity of TakeoffPricingFacade when the priceQuantity cell has been deleted', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'priceQuantityCleared');

      initComponent();

      const onEditingEvent = { column: { dataField: 'priceQuantity' } };
      const onRowUpdatingEvent = { newData: { priceQuantity: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceQuantityCleared).toHaveBeenCalledWith();
    });

    it('should call updatePriceQuantity of TakeoffPricingFacade when the priceQuantity cell has been updated', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'priceQuantityUpdated');

      initComponent();

      const onEditingEvent = { column: { dataField: 'priceQuantity' } };
      const onRowUpdatingEvent = { newData: { priceQuantity: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.priceQuantityUpdated).toHaveBeenCalledWith(5);
    });
  });

  describe('onRowUpdated', () => {
    it('should set status on none', () => {
      initComponent();

      component.onRowUpdated();

      expect(gridItemsUpdateMonitor.setUpdateStatusItemsGrid).toHaveBeenCalledOnceWith(UPDATE_STATUS.none);
    });
  });

  describe('onRowValidating', () => {
    it('should call updateValueAndValidity for the nested pricing form of the takeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      component.takeoffForm = new FormGroup([]);
      component.isEditable = true;
      fixture.detectChanges();
      const updateValueAndValiditySpy = spyOn(component.takeoffForm.controls.takeoffPricing, 'updateValueAndValidity');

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
      const updateValueAndValiditySpy = spyOn(component.takeoffForm.controls.takeoffPricing, 'updateValueAndValidity');

      const onKeyDownEvent = { event: { key: 'Escape' } };
      component.onKeyDown(onKeyDownEvent);

      expect(updateValueAndValiditySpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});

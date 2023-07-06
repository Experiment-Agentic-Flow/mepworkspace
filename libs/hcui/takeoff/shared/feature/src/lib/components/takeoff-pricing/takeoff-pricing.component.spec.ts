import { TestBed, waitForAsync } from '@angular/core/testing';
import { AbstractControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';
import { TakeoffPricingComponent } from './takeoff-pricing.component';

describe('TakeoffPricingComponent', () => {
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
    const translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FormsModule, ReactiveFormsModule],
      declarations: [TakeoffPricingComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
        { provide: TakeoffPricingGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPricingComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data depending on the currency string', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          allowColumnReordering: false,
          allowColumnResizing: false,
          editing: jasmine.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([
        { price: 38.79, priceQuantity: 9, priceTotal: 78.45 },
      ]);
      done();
    });

    it('should set the column definition data depending on the isEditable', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.isEditable = true;
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.price  ($)',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.priceUnit',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.totalPrice  ($)',
        })
      );
      done();
    });

    it('should reload the datasource when pricing is updated', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currency = 'USD';

      component.ngOnInit();

      takeoffPricingSubject.next({
        price: 10,
        priceQuantity: 5,
        priceTotal: 20,
      });

      expect(component.gridOptions.dataSource).toEqual([
        { price: 10, priceQuantity: 5, priceTotal: 20 },
      ]);
      done();
    });

    it('should hide the priceQuantity column and change column sizes if showPricingQuantity is false', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currency = 'USD';

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });
      component.showPriceQuantity = false;

      component.ngOnInit();

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.price  ($)',
          width: '50%',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowEditing: false,
          caption: 'en.sharedTakeoffFeature.takeoffPricing.totalPrice  ($)',
          width: '50%',
        })
      );

      expect(component.gridOptions.dataSource).toEqual([
        { price: 38.79, priceQuantity: 9, priceTotal: 78.45 },
      ]);
      done();
    });

    it('shouldupdate the priceColumn caption if priceColumnCaption has a value', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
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

      expect(component.gridOptions.dataSource).toEqual([
        { price: 38.79, priceQuantity: 9, priceTotal: 78.45 },
      ]);
      done();
    });
  });

  describe('validate', () => {
    it('should validate input', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const validationResult = component.validate({} as  AbstractControl<any, any>);

      expect(validationResult).toBeNull();
    });
  });

  describe('onRowUpdating', () => {
    it('should call priceClear of TakeoffPricingFacade when the price cell has been deleted', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'clearPrice');

      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'price' } };
      const onRowUpdatingEvent = { newData: { price: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.clearPrice).toHaveBeenCalledWith();
    });

    it('should call updatePrice of TakeoffPricingFacade when the price cell has been updated', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'updatePrice');

      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'price' } };
      const onRowUpdatingEvent = { newData: { price: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.updatePrice).toHaveBeenCalledWith(5);
    });

    it('should call clearPriceQuantity of TakeoffPricingFacade when the priceQuantity cell has been deleted', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'clearPriceQuantity');

      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'priceQuantity' } };
      const onRowUpdatingEvent = { newData: { priceQuantity: null } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.clearPriceQuantity).toHaveBeenCalledWith();
    });

    it('should call updatePriceQuantity of TakeoffPricingFacade when the priceQuantity cell has been updated', () => {
      const takeoffPricingFacade = TestBed.inject(TakeoffPricingFacade);
      spyOn(takeoffPricingFacade, 'updatePriceQuantity');

      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const onEditingEvent = { column: { dataField: 'priceQuantity' } };
      const onRowUpdatingEvent = { newData: { priceQuantity: 5 } };
      component.onEditingStart(onEditingEvent);

      component.onRowUpdating(onRowUpdatingEvent);

      expect(takeoffPricingFacade.updatePriceQuantity).toHaveBeenCalledWith(5);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      spyOn(component.unsubscribe$,'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});

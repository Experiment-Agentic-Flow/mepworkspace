import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade, TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ClearButtonDirective } from '@hcworkspace/shared/legacy/ui';
import { createGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { TakeoffAuditTrailGridColumnDefinition } from 'libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-column-definition';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';
import { TakeoffPricingComponent } from './takeoff-pricing.component';

describe('TakeoffPricingComponent', () => {
  const columnDefinitionsStub = {
    price: {},
    priceQuantity: {
      caption: ""
    },
    priceTotal: {},
  };

  const takeoffPricingSubject = new BehaviorSubject({
    price: 38.79,
    priceQuantity: 9,
    priceTotal: 78.45
  });

  beforeEach(waitForAsync(() => {
    const takeoffPricingFacade = MockService(TakeoffPricingFacade, {
      takeoffPricing$:  takeoffPricingSubject.asObservable(),
    });
    const translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FormsModule, ReactiveFormsModule],
      declarations: [TakeoffPricingComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffPricingFacade, useFactory: () => takeoffPricingFacade },
        { provide: TakeoffPricingGridColumnDefinition, useFactory: () => columnDefinitionsStub }
      ],
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPricingComponent);
    const component = fixture.componentInstance;
    const valueAccessor = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);
    const validator = fixture.debugElement.injector.get(NG_VALIDATORS);

    fixture.detectChanges();

    expect(valueAccessor[0]).toEqual(jasmine.any(TakeoffPricingComponent));
    expect(validator[0]).toEqual(jasmine.any(TakeoffPricingComponent));
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data depending on the currency string', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currency = "USD";

      takeoffPricingSubject.next({ price: 38.79, priceQuantity: 9, priceTotal: 78.45 });

      component.ngOnInit();

      expect(component.gridOptions).toEqual(jasmine.objectContaining( 
        {
          keyExpr: 'id',
          allowColumnReordering: false,
          allowColumnResizing: false,
          editing: jasmine.objectContaining( {
            mode: 'cell',
          })
        }));
      
      expect(component.gridOptions.columns[0]).toEqual(jasmine.objectContaining({
        allowEditing: false,
        caption: 'en.sharedTakeoffFeature.takeoffPricing.price  ($)'
      }));
      expect(component.gridOptions.columns[1]).toEqual(jasmine.objectContaining({
        allowEditing: false,
        caption: 'en.sharedTakeoffFeature.takeoffPricing.priceUnit'
      }));
      expect(component.gridOptions.columns[2]).toEqual(jasmine.objectContaining({
        allowEditing: false,
        caption: 'en.sharedTakeoffFeature.takeoffPricing.totalPrice  ($)'
      }));

      (component.gridOptions.dataSource  as DataSource).load().then(() =>{
        expect((component.gridOptions.dataSource as DataSource).items()).toEqual(
          [{ price: 38.79, priceQuantity: 9, priceTotal: 78.45 }]
          );
        done();
      });

    });

    it('should reload the datasource when pricing is updated', (done) => {
      const fixture = TestBed.createComponent(TakeoffPricingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.currency = "USD";

      component.ngOnInit();

      const reloadSpy = spyOn((component.gridOptions.dataSource as DataSource),"reload");

      takeoffPricingSubject.next({
        price: 10,
        priceQuantity: 5,
        priceTotal: 20
      });

      (component.gridOptions.dataSource  as DataSource).load().then(() =>{
        expect((component.gridOptions.dataSource as DataSource).items()).toEqual(
          [{ price: 10, priceQuantity: 5, priceTotal: 20 }]
          );
        done();
      });
    });
  });
});

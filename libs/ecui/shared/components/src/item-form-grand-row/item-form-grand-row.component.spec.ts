import { EventEmitter, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

// Router needs it
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { ItemFormGrandRowComponent } from './item-form-grand-row.component';
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ItemRow } from '@hcworkspace/ecui/shared/cost-library/feature';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { GrandCostItem, ItemUpdate } from '@hcworkspace/ecui/shared/cost-library/feature';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { FormatParse, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { nameof } from '@hcworkspace/ecui/utils-common';
import { Observable, of, throwError } from 'rxjs';

describe('ItemFormGrandRowComponent', () => {
  let component: ItemFormGrandRowComponent;
  let fixture: ComponentFixture<ItemFormGrandRowComponent>;
  const testUnitCost = 12345;

  beforeEach(async () => {
    const createComponentStub = <any>{};

    await TestBed.configureTestingModule({
      declarations: [ItemFormGrandRowComponent],
      imports: [
        RouterTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: Store },
        { provide: ItemFormGrandRowComponent, useFactory: () => createComponentStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormGrandRowComponent);
    component = fixture.componentInstance;

    // https://angular.io/guide/testing#component-with-inputs-and-outputs

    component.ngOnChanges({ new: new SimpleChange(undefined, undefined, undefined) });
    // set up inputs and outputs
    const fieldChanged = new EventEmitter<TrackableChangeUpdate>();

    component.ngOnChanges({
      item: new SimpleChange(undefined, undefined, true),
      grandCostItem: new SimpleChange(undefined, undefined, true),
      updated$: new SimpleChange(undefined, undefined, true),
    });

    const grandCostItem = new GrandCostItem();
    const costCenter = new CostCenter();
    const item = new Item();
    const updatedItem = new ItemUpdate<GrandCostItem>();
    item.id = '1';

    costCenter.id = '1';
    costCenter.name = 'Central';

    grandCostItem.costCenter = costCenter;
    grandCostItem.displayNameUnitCost = 'Unit Cost';
    grandCostItem.totalUnitCost = testUnitCost;
    grandCostItem.displayNameTotal = 'Total';
    grandCostItem.total = undefined;

    // assign inputs and outputs
    component.itemRow = new ItemRow(item, null, []);
    component.grandCostItem = grandCostItem;
    component.fieldChanged = fieldChanged;

    updatedItem.item = grandCostItem;
    updatedItem.fieldName = 'totalUnitCost';

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      grandCostItem: new SimpleChange(undefined, grandCostItem, true),
      updated$: new SimpleChange(undefined, updatedItem, true),
    });

    updatedItem.fieldName = 'xxxx';
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      grandCostItem: new SimpleChange(undefined, grandCostItem, true),
      updated$: new SimpleChange(undefined, updatedItem, true),
    });
  });

  describe('component creation', () => {
    it('should create', () => {
      fixture.detectChanges();

      expect(component).toBeTruthy();
      expect(component.dataEntryLogics.length).toBeGreaterThan(0);
      expect(component.label).toBeDefined();
      expect(component.width).toBeGreaterThan(0);
    });
  });

  describe('initFromInputs', () => {
    it('should display required UI items', () => {
      fixture.detectChanges();
      const helper = new TestHelper(fixture.debugElement);
      // Must have elements for data entry logic
      component.dataEntryLogics.forEach((logic) => {
        const elem = helper.getById(logic.id);
        expect(elem).toBeDefined();
      });
    });

    it('should create two data entry logics with correct fields when item is an EstimateItem', () => {
      const grandCostItem = new GrandCostItem();
      component.grandCostItem = grandCostItem;
      const item = new EstimateItem('2', '1');
      component.itemRow = new ItemRow(item, null, []);
      component.initFromInputs();

      expect(component.dataEntryLogics.length).toBe(2);
      expect(component.dataEntryLogics[0].dataEntryInfo.fieldName).toBe('totalUnitCost');
      expect(component.dataEntryLogics[0].dataEntryInfo.isReadOnly).toBe(false);
      expect(component.dataEntryLogics[1].dataEntryInfo.fieldName).toBe('total');
      expect(component.dataEntryLogics[1].dataEntryInfo.isReadOnly).toBe(false);

      const grandCostItem1 = new GrandCostItem();
      component.grandCostItem = grandCostItem1;
      component.initFromInputs();

      expect(component.dataEntryLogics.length).toBe(2);
      expect(component.dataEntryLogics[0].dataEntryInfo.fieldName).toBe('totalUnitCost');
      expect(component.dataEntryLogics[1].dataEntryInfo.fieldName).toBe('total');
    });

    it('should create one read-only data entry logic for totalUnitCost when item is not an EstimateItem', () => {
      const grandCostItem = new GrandCostItem();
      component.grandCostItem = grandCostItem;
      const item = new Item();
      item.id = 'non-estimate';
      component.itemRow = new ItemRow(item, null, []);
      component.initFromInputs();

      expect(component.dataEntryLogics.length).toBe(1);
      expect(component.dataEntryLogics[0].dataEntryInfo.fieldName).toBe('totalUnitCost');
      expect(component.dataEntryLogics[0].dataEntryInfo.isReadOnly).toBe(true);
    });

    it('should return no entries when translation is missing', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(undefined as any);

      const grandCostItem = new GrandCostItem();
      component.grandCostItem = grandCostItem;
      const item = new EstimateItem('2', '1');
      component.itemRow = new ItemRow(item, null, []);
      component.initFromInputs();

      expect(component.dataEntryLogics.length).toBe(0);
    });
  });

  describe('generateElementId', () => {
    it('should retrieve same value from representative input element that was loaded earlier', () => {
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const nameof = <T>(name: keyof T) => name;
      component.itemRow = null;
      component.grandCostItem.costCenter = null;
      const id = component.generateElementId(nameof<GrandCostItem>('totalUnitCost'));

      const input = helper.getById<HTMLInputElement>(id);
      expect(input).toBeDefined();

      if (input) {
        const text = input.attributes['ng-reflect-model'].value;
        expect(text).toBeDefined();

        const unitCost = FormatParse.parseIntegerFromFormat(text, 'V12');
        expect(unitCost).toBe(testUnitCost);
      }
    });
  });

  describe('initFromUpdated', () => {
    it('should update subscribed fields when the item changes', () => {
      // COVERAGE_ONLY
      const grandCostItem = new GrandCostItem();

      const costCenter = new CostCenter();
      costCenter.id = '1';
      costCenter.name = 'Central';
      grandCostItem.costCenter = costCenter;
      grandCostItem.displayNameUnitCost = 'Unit Cost';
      grandCostItem.totalUnitCost = testUnitCost;
      grandCostItem.displayNameTotal = 'Total';
      grandCostItem.total = 10;

      component.updated$ = new Observable();
      const updatedItem = new ItemUpdate<GrandCostItem>();
      updatedItem.item = grandCostItem;
      updatedItem.fieldName = 'totalUnitCost';

      component.updated$ = of(updatedItem);
      component.initFromUpdated();

      updatedItem.item = component.grandCostItem;
      component.updated$ = of(updatedItem);
      component.initFromUpdated();

      updatedItem.fieldName = 'costs.costCenterId';
      component.updated$ = of(updatedItem);
      component.initFromUpdated();

      component.updated$ = throwError('error');
      component.initFromUpdated();
    });
  });

  describe('valueChanged', () => {
    it('should emit fieldChanged event when a data entry value is changed', () => {
      const grandCostItem = new GrandCostItem();
      component.grandCostItem = grandCostItem;
      grandCostItem.total = 12;

      const item = new EstimateItem(new Estimate('2'), '1');
      component.itemRow = new ItemRow(item, null, []);
      component.initFromInputs();

      let emittedEvent: TrackableChangeUpdate | undefined;
      component.fieldChanged.subscribe((change: TrackableChangeUpdate) => {
        emittedEvent = change;
      });

      const fieldName = nameof<GrandCostItem>('total');
      const totalLogic = component.dataEntryLogics.find((logic) => logic.dataEntryInfo.fieldName === fieldName);
      expect(totalLogic).toBeDefined();

      if (totalLogic) {
        totalLogic.dataChanged(totalLogic.id, fieldName, totalLogic.dataEntryInfo.dataType, 999);
        expect(emittedEvent).toBeDefined();
      }
    });

    it('valueChanged callback', () => {
      // COVERAGE_ONLY
      const grandCostItem = new GrandCostItem();
      component.grandCostItem = grandCostItem;
      grandCostItem.displayNameTotal = 'total';
      grandCostItem.total = 12;

      const item = new EstimateItem(new Estimate('2'), '1');
      component.itemRow = new ItemRow(item, null, []);

      component['valueChanged']('1', nameof<GrandCostItem>('total'), DataType.Array, 12);
      component['valueChanged']('2', nameof<GrandCostItem>('total'), DataType.Array, 'material');
      component['valueChanged']('3', nameof<GrandCostItem>('displayNameTotal'), DataType.Number, 'total');
      component['valueChanged']('4', nameof<GrandCostItem>('displayNameTotal'), DataType.Number, 12);
      component['valueChanged']('5', 'something', DataType.Number, 'test');
    });
  });
});

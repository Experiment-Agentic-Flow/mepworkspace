import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TotalsPageEditItem } from '../totals-page-edit-item';
import { ConditionCriteria, DataType, ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { EditMarkupComponent } from './edit-markup.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  NameSearchProvider,
  NameSearchType,
  SuggestionSelection,
  TextInputLogic,
  ViewConditionInfo,
  FilterModel,
  UiCommonModule,
} from '@hcworkspace/ecui/ui-common';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from '../../../../data/totalspageitem';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';

describe('EditMarkupComponent', () => {
  let component: EditMarkupComponent;
  let fixture: ComponentFixture<EditMarkupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        UiCommonModule,
      ],
      declarations: [EditMarkupComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditMarkupComponent);
    component = fixture.componentInstance;
    let t1 = new TotalsPageItem('1', '1', 'Net Costs', TotalsPageItemType.NetCosts, undefined, 0, []);
    let t2 = new TotalsPageItem('1', '2', 'Markup 1', TotalsPageItemType.Markup, MarkupCalcType.Percent, 10, []);
    let t3 = new TotalsPageItem('1', '3', 'Markup 2', TotalsPageItemType.Markup, MarkupCalcType.Percent, 10, []);
    let t4 = new TotalsPageItem('1', '4', 'Gross Costs', TotalsPageItemType.GrandTotal, undefined, 0, []);

    let te1 = new TotalsPageEditItem(t1);
    let te2 = new TotalsPageEditItem(t2);
    let te3 = new TotalsPageEditItem(t3);
    let te4 = new TotalsPageEditItem(t4);
    component.totalsPageItemList = [te1, te2, te3, te4];
    fixture.detectChanges();
  });

  describe('input change handling', () => {
    it('should handle all code paths when various inputs are provided', () => {
      // COVERAGE_ONLY
      const item = new TotalsPageEditItem();
      item.totalsPageItem.name = 'name';
      item.totalsPageItem.applyToMarkupsAndTotals = ['subtotal'];
      item.totalsPageItem.compoundingSubtotal = true;

      component.markup = item;
      component.totalsPageItemList = [item];
      component.focusByFieldName = 'name';

      component.ngOnChanges({
        totalsPageItemList: new SimpleChange(null, component.totalsPageItems, null),
        focusByFieldName: new SimpleChange(null, component.focusByFieldName, null),
        markupToEdit: new SimpleChange(null, component.markup, null),
      });
      fixture.detectChanges();

      expect(component).toBeTruthy();
      // Coverage else path
      component.ngOnChanges({
        totalsPageItemList: new SimpleChange(null, undefined, null),
        focusByFieldName: new SimpleChange(null, undefined, null),
        markupToEdit: new SimpleChange(null, component.markup, null),
      });

      component.ngOnChanges({
        totalsPageItemList: new SimpleChange(null, undefined, null),
        focusByFieldName: new SimpleChange(null, undefined, null),
        markupToEdit: new SimpleChange(null, undefined, null),
      });
    });
  });

  describe('onNameChange', () => {
    it('should emit fieldChanged with updated name when name is valid', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.nameLogic.value = 'new name';
      component.onNameChange();
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'name',
          newValue: 'new name',
        })
      );
    });

    it('should not emit fieldChanged when name has an error', () => {
      const onChangeSpy = jest.spyOn(component.fieldChanged, 'emit');
      component.nameLogic.errorCode = 'error';
      component.onNameChange();
      expect(onChangeSpy).not.toHaveBeenCalled();
    });

    it('should emit fieldChanged with updated tag when tag is valid and not emit when tag has an error', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.tagLogic.value = 'new-tag';
      component.onTagChange();
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'tag',
          newValue: 'new-tag',
        })
      );

      spy.mockClear();
      component.tagLogic.errorCode = 'error';
      component.onTagChange();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onValueChange', () => {
    it('should emit fieldChanged with numeric value when value is valid', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.valueLogic.value = '1';
      component.onValueChange();
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'value',
          newValue: 1,
        })
      );
      expect(component.valueLogic.validateKey()).toBe(true);
    });
  });

  describe('setFieldValues', () => {
    xit('validate name on blur', () => {
      component.markup = new TotalsPageEditItem();
      fixture.detectChanges();
      component.nameLogic = new TextInputLogic();

      const totalPageItem = new TotalsPageEditItem();
      totalPageItem.totalsPageItem.id = '2';
      totalPageItem.totalsPageItem.name = 'name1';

      component.totalsPageItemList = [totalPageItem];
      expect(component.totalsPageItems.length).toBeGreaterThan(0);

      component.focusByFieldName = 'name';
      component.setFieldValues(totalPageItem);
    });
  });

  describe('validateNameKey', () => {
    it('validate name on key', () => {
      component.nameLogic.value = 'name';
      component.validateNameKey();
      expect(component.nameLogic.errorCode).toBe('');

      component.nameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateNameKey();
      expect(component.nameLogic.errorCode).toBe('fieldMustBeFewerChars');

      component.nameLogic.value = null;
      component.validateNameKey();
      expect(component.nameLogic.value).toBe(null);
    });
  });

  describe('calcTypeChanged', () => {
    it('should update selectedCalcType and emit fieldChanged when a valid calc type id is provided', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.calcTypes = [
        { id: '0', name: 'Percent' },
        { id: '1', name: 'Per Hour' },
        { id: '2', name: 'Lump Sum' },
      ];
      component.calcTypes.forEach((ct) => {
        component.calcTypeChanged(ct.id);
        expect(component.selectedCalcType.id).toBe(ct.id);
        expect(component.selectedCalcType.name).toBe(ct.name);
      });
      // emit is only fired when the value changes; Percent (0) is the default, so only two non-default changes fire
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'calcType', newValue: 1 }));
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'calcType', newValue: 2 }));
      // should do nothing when key is undefined or not found
      component.calcTypeChanged(undefined);
      component.calcTypeChanged('4');
      expect(component.selectedCalcType.id).toBe('2');
    });
  });

  describe('onMarkupApplyToSelected', () => {
    it('should update markupApplyToLogic value and emit fieldChanged when a non-circular selection is made', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      const dummyItems: TotalsPageItem[] = [
        new TotalsPageItem('estimate', 'subtotal3', 'Total', TotalsPageItemType.Markup, 0, 0, ['markup']),
      ];
      const selection = new SuggestionSelection();
      selection.suggestion = new NameSearchType<TotalsPageItem>(dummyItems[0]);
      component.markupSearchProvider.setItems(dummyItems);

      component.onMarkupApplyToSelected(selection);
      expect(component.markupApplyToLogic.hasError).toBeFalsy();
      expect(component.markupApplyToLogic.value).toBe('Total');
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'applyToMarkupsAndTotals',
          newValue: ['subtotal3'],
        })
      );
    });
  });

  describe('onMarkupApplyToEntered', () => {
    it('should clear error and resolve entered value when called with various inputs', () => {
      const applyTolist = [
        { id: '1', name: 'service' },
        { id: '2', name: 'tax' },
      ];

      component.markupSearchProvider = new NameSearchProvider<{ id: string; name: string }>();
      component.markupSearchProvider.setItems(applyTolist, true);
      component.onMarkupApplyToEntered();

      component.markupApplyToLogic.value = 'service';
      component.onMarkupApplyToEntered();
      expect(component.markupApplyToLogic.hasError).toBeFalsy();
      expect(component.markupApplyToLogic.value).toBe('service');

      component.markupApplyToLogic.value = 'Default';
      component.onMarkupApplyToEntered();
      expect(component.markupApplyToLogic.hasError).toBeFalsy();
      expect(component.markupApplyToLogic.value).toBe('Default');

      component.markupApplyToLogic.value = '';
      component.onMarkupApplyToEntered();
      expect(component.markupApplyToLogic.hasError).toBeFalsy();
      expect(component.markupApplyToLogic.value).toBe('');
    });
  });

  describe('causesCircularReference', () => {
    it('should return false when no circular reference exists and true when a circular reference is detected', () => {
      let t1 = new TotalsPageItem('1', '1', 'Net Costs', TotalsPageItemType.NetCosts, undefined, 0, []);
      let t2 = new TotalsPageItem('1', '2', 'Markup 1', TotalsPageItemType.Markup, MarkupCalcType.Percent, 10, []);
      let t3 = new TotalsPageItem('1', '3', 'Markup 2', TotalsPageItemType.Markup, MarkupCalcType.Percent, 10, []);
      let t4 = new TotalsPageItem('1', '4', 'Gross Costs', TotalsPageItemType.GrandTotal, undefined, 0, []);

      let te1 = new TotalsPageEditItem(t1);
      let te2 = new TotalsPageEditItem(t2);
      let te3 = new TotalsPageEditItem(t3);
      let te4 = new TotalsPageEditItem(t4);
      component.totalsPageItemList = [te1, te2, te3, te4];
      component.markup = te2;
      let circle = component.causesCircularReference('3');
      expect(circle).toBe(false);

      t2.applyToMarkupsAndTotals = ['3'];

      component.markup = te3;
      circle = component.causesCircularReference('2');
      expect(circle).toBe(true);
    });
  });

  describe('onRestrictToComboChanged', () => {
    it('should map checked cost type ids to codes and emit fieldChanged with the new restrict-to list when cost types are present', () => {
      const mockCostTypes = CostTypeTemplates.getMockCostTypes();
      component.costTypes = mockCostTypes;
      const totalPageItem = new TotalsPageEditItem();
      totalPageItem.totalsPageItem.id = '2';
      totalPageItem.totalsPageItem.name = 'name1';
      totalPageItem.totalsPageItem.restrictToCostTypes = ['Labor'];
      component.totalsPageItemList = [];
      component.totalsPageItemList.push(totalPageItem);
      component.markup = totalPageItem;

      component.setFieldValues(totalPageItem);
      expect(component.restrictToCheckedItemIds.length).toBe(1);
      expect(component.valueLogic.errorCode).toBe('');
      expect(component.valueLogic.errorArgs).toBeUndefined();

      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onRestrictToComboChanged();
      expect(component.restrictToCheckedItemCodes.length).toBe(1);
      expect(component.restrictToCheckedItemCodes[0]).toBe('Labor');
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'restrictToCostTypes',
          newValue: ['Labor'],
        })
      );

      // Coverage
      component.translateFrom('prefix', 'key');
      component.checkboxClicked('printOrReport');
      const labor = mockCostTypes.mustFind((ct) => ct.code === 'Labor');
      totalPageItem.totalsPageItem.restrictToCostTypes.push('Material');
      totalPageItem.setupCostTypeDisplay([labor]);
      // else path
      labor.isDeleted = true;
      component.costTypes = [labor];
      totalPageItem.totalsPageItem.restrictToCostTypes = undefined;
      totalPageItem.setupCostTypeDisplay([labor]);

      component.markup.totalsPageItem.restrictToCostTypes = undefined;
      totalPageItem.totalsPageItem.conditions = undefined;
      component.setFieldValues(totalPageItem);
    });

    it('should produce empty restrictToCheckedItemCodes and emit empty list when restrictToCostTypes is empty', () => {
      const totalPageItem = new TotalsPageEditItem();
      totalPageItem.totalsPageItem.id = '2';
      totalPageItem.totalsPageItem.name = 'name1';
      totalPageItem.totalsPageItem.restrictToCostTypes = [];
      component.totalsPageItemList = [];
      component.totalsPageItemList.push(totalPageItem);
      component.markup = totalPageItem;

      component.setFieldValues(totalPageItem);
      expect(component.restrictToCheckedItemIds.length).toBe(0);

      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onRestrictToComboChanged();
      expect(component.restrictToCheckedItemCodes.length).toBe(0);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'restrictToCostTypes',
          newValue: [],
        })
      );
    });
  });

  describe('onAddCondition', () => {
    it('should add a condition to allViewConditionInfo and emit fieldChanged when conditions are updated', () => {
      const condition = new ViewConditionInfo(
        '1',
        'test',
        'test name',
        DataType.String,
        ConditionCriteria.IsAssigned,
        '',
        ''
      );
      component.allViewConditonInfo = [];
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onAddCondition([condition]);
      expect(component.allViewConditonInfo.length).toBe(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'conditions' }));
      // Coverage
      condition.booleanOr = false;
      component.onUpdateCondition([condition, true]);
      component.filterChanged({ fcEvent: undefined, changedByUser: true });
      // else path
      condition.booleanOr = true;
      component.markup.totalsPageItem.conditions = undefined;
      component.onAddCondition([condition]);
      component.onUpdateCondition([condition, false]);
      component.filterChanged({ fcEvent: undefined, changedByUser: true });
      component.markup.totalsPageItem.restrictToCostTypes = undefined;
      component.onRestrictToComboChanged();
    });
  });

  describe('onRemoveCondition', () => {
    it('should remove a condition from allViewConditionInfo and emit fieldChanged when the matching condition is found', () => {
      const condition = new ViewConditionInfo(
        '1',
        'test',
        'test name',
        DataType.String,
        ConditionCriteria.IsAssigned,
        '',
        ''
      );
      component.allViewConditonInfo = [condition];

      const fm = new FilterModel();
      ((fm.id = '1'), (fm.name = 'test'));
      fm.condition = condition;

      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onRemoveCondition(fm);
      expect(component.allViewConditonInfo.length).toBe(0);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'conditions' }));
      // else path
      component.markup.totalsPageItem.conditions = undefined;
      component.onRemoveCondition(fm);
    });
  });

  describe('undoRedoStack', () => {
    it('should restore field values from markup when undo events are emitted for each supported field', () => {
      const undoRedoStack = new UndoRedoStack();
      component.undoRedoStack = undoRedoStack;
      const item = new TotalsPageEditItem();
      item.totalsPageItem.id = '1';
      item.totalsPageItem.name = 'markup';
      item.totalsPageItem.tag = 'tag';
      item.totalsPageItem.value = 1;
      item.totalsPageItem.calcType = MarkupCalcType.PerHour;
      component.markup = item;
      component.setFieldValues(item);

      undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'name', method: ChangeMethod.Undo });
      expect(component.nameLogic.value).toBe('markup');

      undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'tag', method: ChangeMethod.Undo });
      expect(component.tagLogic.value).toBe('tag');

      undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'value', method: ChangeMethod.Undo });
      expect(component.valueLogic.value).toBe('1');

      undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'calcType', method: ChangeMethod.Undo });
      expect(component.selectedCalcType.id).toBe('1');

      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'applyToOnlyTaxableItems',
        method: ChangeMethod.Undo,
      });
      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'allocatable',
        method: ChangeMethod.Undo,
      });
      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'excludeFromReports',
        method: ChangeMethod.Undo,
      });
      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'restrictToCostTypes',
        method: ChangeMethod.Undo,
      });
      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'applyToMarkupsAndTotals',
        method: ChangeMethod.Undo,
      });
      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'conditions',
        method: ChangeMethod.Undo,
      });
    });
  });
});

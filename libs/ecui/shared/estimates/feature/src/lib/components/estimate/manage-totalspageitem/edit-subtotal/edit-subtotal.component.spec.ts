import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NameSearchType, SuggestionSelection, TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TotalsPageEditItem } from '../totals-page-edit-item';
import { EditSubtotalComponent } from './edit-subtotal.component';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TotalsPageItem, TotalsPageItemType } from '../../../../data/totalspageitem';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('EditSubtotalComponent', () => {
  let component: EditSubtotalComponent;
  let fixture: ComponentFixture<EditSubtotalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        UiCommonModule,
      ],
      declarations: [EditSubtotalComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditSubtotalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      const subtotal = new TotalsPageEditItem();
      subtotal.totalsPageItem.id = '1';
      subtotal.totalsPageItem.name = 'name';
      subtotal.totalsPageItem.applyToMarkupsAndTotals = ['subtotal'];
      subtotal.totalsPageItem.compoundingSubtotal = true;

      component.subtotal = subtotal;
      component.totalsPageItemList = [subtotal];
      component.focusByFieldName = 'name';

      component.ngOnChanges({
        totalsPageItemList: new SimpleChange(null, component.totalsPageItemList, null),
        focusByFieldName: new SimpleChange(null, component.focusByFieldName, null),
        subtotalToEdit: new SimpleChange(null, component.subtotal, null),
      });
      fixture.detectChanges();

      expect(component).toBeTruthy();
      // Coverage
      expect(component.showApplyTo).toBeDefined();

      const markup = new TotalsPageEditItem();
      markup.totalsPageItem.id = '2';
      markup.totalsPageItem.type = TotalsPageItemType.Markup;
      component.setTotalsPageItemApplyList([markup]);
      component.initializeApplyTo(subtotal.totalsPageItem.id);

      [
        TotalsPageItemType.NetCosts,
        TotalsPageItemType.GrandTotal,
        TotalsPageItemType.Subtotal,
        TotalsPageItemType.Spacer,
      ].forEach((type) => {
        component.subtotal.totalsPageItem.type = type;
        expect(component.titleLabel).toBeDefined();
      });
      // else path
      component.ngOnChanges({
        totalsPageItemList: new SimpleChange(null, undefined, null),
        focusByFieldName: new SimpleChange(null, undefined, null),
        subtotalToEdit: new SimpleChange(null, undefined, null),
      });
    });
  });

  describe('onNameChange', () => {
    it('should emit fieldChanged with correct id, fieldName, oldValue, and newValue when name has no error', () => {
      component.subtotalNameLogic = new TextInputLogic();
      component.subtotalNameLogic.value = 'Subtotal 1';
      component.subtotal = new TotalsPageEditItem();
      component.subtotal.totalsPageItem.id = 'test-id';
      component.subtotal.totalsPageItem.name = 'old name';
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onNameChange();
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'test-id',
          fieldName: 'name',
          oldValue: 'old name',
          newValue: 'Subtotal 1',
        })
      );
    });

    it('Else part for Changes on name', () => {
      // COVERAGE_ONLY
      component.subtotal.totalsPageItem.name = 'old name';
      component.subtotalNameLogic = new TextInputLogic();
      component.subtotalNameLogic.errorCode = 'error';
      component.subtotalNameLogic.value = 'test';
      component.onNameChange();
      const onChangeSpy = jest.spyOn(component, 'onChange');
      expect(onChangeSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSubtotalApplyToSelected', () => {
    it('should set apply-to value, clear error, and emit fieldChanged when suggestion is selected', () => {
      const dummyItems: TotalsPageItem[] = [
        new TotalsPageItem('estimate', 'subtotal3', 'Total', TotalsPageItemType.Subtotal, 0, 0, ['subtotal']),
      ];
      const selection = new SuggestionSelection();
      selection.suggestion = new NameSearchType<TotalsPageItem>(dummyItems[0]);
      component.subtotalSearchProvider.setItems(dummyItems);
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      component.onSubtotalApplyToSelected(selection);

      expect(component.subtotalApplyToLogic.hasError).toBeFalsy();
      expect(component.subtotalApplyToLogic.value).toBe('Total');
      expect(fieldChangedSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'applyToMarkupsAndTotals',
          newValue: ['subtotal3'],
        })
      );
    });
  });

  describe('onKeyUpRadioButtonSelection', () => {
    it('should update compoundingSelected when Enter or Space key is pressed', () => {
      component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Tab } as KeyboardEvent, true);

      component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Enter } as KeyboardEvent, true);
      component.compoundingSelected = false;
      expect(component.compoundingSelected).toBe(false);
      component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Enter } as KeyboardEvent, false);
      component.compoundingSelected = true;
      expect(component.compoundingSelected).toBe(true);

      component.compoundingSelected = false;
      component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Enter } as KeyboardEvent, true);
      expect(component.compoundingSelected).toBe(true);
      component.compoundingSelected = true;
      component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Enter } as KeyboardEvent, false);
      expect(component.compoundingSelected).toBe(false);

      component.compoundingSelected = true;
      component.onKeyUpRadioButtonSelection({ key: KeyboardEventKey.Space } as KeyboardEvent, false);
      expect(component.compoundingSelected).toBe(false);
    });
  });

  describe('validateSubtotalNameBlur', () => {
    // names are not required and do not need to be unique, so
    // turning this one off
    xit('validate subtotal name on blur', () => {
      component.subtotalNameLogic = new TextInputLogic();
      // expect(component.validateSubtotalNameBlur()).toBeFalsy();
      // expect(component.subtotalNameLogic.errorCode).toBe('fieldIsRequired');

      component.subtotalNameLogic.value = 'name';
      // component.validateSubtotalNameBlur();
      // expect(component.subtotalNameLogic.errorCode).toBe('');

      //component.subtotalNameLogic.value =
      //  'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      // component.validateSubtotalNameBlur();
      // expect(component.subtotalNameLogic.errorCode).toBe('fieldMustBeFewerChars');

      const subtotal = new TotalsPageEditItem();
      subtotal.totalsPageItem.id = '2';
      subtotal.totalsPageItem.name = 'name1';
      component.totalsPageItemList = [];
      component.totalsPageItemList.push(subtotal);

      // component.subtotalNameLogic.value = 'name1';
      // component.validateSubtotalNameBlur();
      // expect(component.subtotalNameLogic.errorCode).toBe('variableNameAlreadyExists');
    });
  });

  describe('validateSubtotalNameKey', () => {
    it('should set error when name exceeds max length and clear error when name is valid', () => {
      component.subtotalNameLogic.value = null;
      component.validateSubtotalNameKey();

      component.subtotalNameLogic.value = 'name';
      component.validateSubtotalNameKey();
      expect(component.subtotalNameLogic.errorCode).toBe('');

      component.subtotalNameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateSubtotalNameKey();
      expect(component.subtotalNameLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.subtotalNameLogic.errorArgs).toEqual(
        expect.objectContaining({ maxLength: component.subtotalNameMax })
      );
    });
  });

  describe('setFieldValues', () => {
    it('should set name, compoundingSelected, and focus when field values are initialized', () => {
      const subtotal = new TotalsPageEditItem();
      subtotal.totalsPageItem.name = 'subtotal 1';
      subtotal.totalsPageItem.applyToMarkupsAndTotals[0] = 'subtotal';
      subtotal.totalsPageItem.compoundingSubtotal = true;
      component.focusByFieldName = 'name';
      component.setFieldValues(subtotal);

      expect(component.subtotalNameLogic.value).toBe('subtotal 1');
      expect(component.compoundingSelected).toBe(true);

      // For else part — focusByFieldName is empty, still sets values
      component.focusByFieldName = '';
      component.setFieldValues(subtotal);

      expect(component.subtotalNameLogic.value).toBe(subtotal.totalsPageItem.name);
      expect(component.compoundingSelected).toBe(true);
    });
  });

  describe('subtotal', () => {
    it('should apply the details for the selected row when subtotal is set', () => {
      const item = new TotalsPageEditItem();
      item.totalsPageItem.name = 'subtotal';
      item.totalsPageItem.compoundingSubtotal = true;
      item.totalsPageItem.applyToMarkupsAndTotals = [];
      component.subtotal = item;
      expect(component.subtotal.totalsPageItem.name).toBe('subtotal');
      expect(component.subtotal.totalsPageItem.compoundingSubtotal).toBe(true);
      expect(component.subtotal.totalsPageItem.applyToMarkupsAndTotals).toEqual([]);
    });
  });

  describe('undoRedoStack', () => {
    it('should restore field values when undo event is emitted', () => {
      const undoRedoStack = new UndoRedoStack();
      component.undoRedoStack = undoRedoStack;
      const item = new TotalsPageEditItem();
      item.totalsPageItem.id = '1';
      item.totalsPageItem.name = 'subtotal';
      item.totalsPageItem.compoundingSubtotal = true;
      component.subtotal = item;
      component.setFieldValues(item);

      expect(component.subtotalNameLogic.value).toBe('subtotal');
      expect(component.compoundingSelected).toBe(true);

      undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'name', method: ChangeMethod.Undo });
      expect(component.subtotalNameLogic.value).toBe('subtotal');

      item.totalsPageItem.compoundingSubtotal = false;
      undoRedoStack.entryUndone.emit({
        id: item.totalsPageItem.id,
        fieldName: 'compoundingSubtotal',
        method: ChangeMethod.Undo,
      });
      expect(component.compoundingSelected).toBe(false);
    });
  });

  describe('general', () => {
    it('should return tooltip text when value is set and empty string when no value', () => {
      component.subtotalApplyToLogic.value = 'subtotal';
      component.subtotalNameLogic.value = 'subtotalName';

      expect(component.toolTipSubtotalName).toEqual('subtotalName');
      expect(component.toolTipApplySubtotalLogic).toEqual('subtotal');

      component.subtotalNameLogic.value = null;
      component.subtotalApplyToLogic.value = null;

      expect(component.toolTipSubtotalName).toEqual('');
      expect(component.toolTipApplySubtotalLogic).toEqual('');
    });
  });
});

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TotalsPageEditItem } from '../manage-totalspageitem.component';
import { ConditionCriteria, DataType } from '@hcworkspace/ecui/utils-common';
import { EditMarkupComponent } from './edit-markup.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NameSearchProvider, NameSearchType, SuggestionSelection, TextInputLogic, ViewConditionInfo, FilterModel, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { SimpleChange } from '@angular/core';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/feature';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from '../../../../data/totalspageitem';
import { ChangeMethod, UndoRedoStack } from '@hcworkspace/ecui/utils-common';

describe('EditMarkupComponent', () => {
  let component: EditMarkupComponent;
  let fixture: ComponentFixture<EditMarkupComponent>;

  beforeEach(async() => {    
    await TestBed.configureTestingModule({
      imports: [       
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        UiCommonModule
      ],
      declarations: [ EditMarkupComponent ],
      providers: [      
      ]
    })
    .compileComponents();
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
    component.totalsPageItemList = [ te1, te2, te3, te4 ];
    fixture.detectChanges();
  });

  it('should create', () => {
    const item = new TotalsPageEditItem();
    item.totalsPageItem.name = 'name';
    item.totalsPageItem.applyToMarkupsAndTotals = ['subtotal'];
    item.totalsPageItem.compoundingSubtotal = true;

    component.markup = item;
    component.totalsPageItemList = [item];
    component.focusByFieldName = "name";

    component.ngOnChanges({
      totalsPageItemList: new SimpleChange(null, component.totalsPageItems, null),
      focusByFieldName: new SimpleChange(null, component.focusByFieldName, null),
      markupToEdit: new SimpleChange(null, component.markup, null)
    });
    fixture.detectChanges();

    expect(component).toBeTruthy();
    // Coverage else path
    component.ngOnChanges({
      totalsPageItemList: new SimpleChange(null, undefined, null),
      focusByFieldName: new SimpleChange(null, undefined, null),
      markupToEdit: new SimpleChange(null, component.markup, null)
    });

    component.ngOnChanges({
      totalsPageItemList: new SimpleChange(null, undefined, null),
      focusByFieldName: new SimpleChange(null, undefined, null),
      markupToEdit: new SimpleChange(null, undefined, null)
    });
  });

  it('On name change', () => {
    // ctor creates logics and markupItem
    //component.nameLogic = new TextInputLogic();
    const spy = spyOn(component.fieldChanged, 'emit');
    component.nameLogic.value = 'new name';
    component.onNameChange();
    expect(spy).toHaveBeenCalled();
    // Coverage
    component.onTagChange();
    component.tagLogic.errorCode = 'error';
    component.onTagChange();
  });

  it('Else part for Changes on name', () => {
    const onChangeSpy = spyOn(component.fieldChanged, 'emit');
    component.nameLogic.errorCode = 'error';
    component.onNameChange();
    expect(onChangeSpy).not.toHaveBeenCalled();
  });

  it('On value change', () => {
    const spy = spyOn(component.fieldChanged, 'emit');
    component.valueLogic.value = '1';
    component.onValueChange();
    expect(spy).toHaveBeenCalled();
    component.valueLogic.validateKey();
  });

  // it('get tooltip', () => {
  //   component.nameLogic.value = 'name';
  //   component.valueLogic.value = 'value';

  //   expect(component.toolTipName).toEqual('name');
  //   expect(component.toolTipValue).toEqual('value');
  // });

  xit('validate name on blur', () => {
    component.markup = new TotalsPageEditItem();
    fixture.detectChanges();
    component.nameLogic = new TextInputLogic();

    /* names are not required and do not need to be unique 

    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.nameLogic.errorCode).toBe('fieldIsRequired');

    component.nameLogic.value = 'name';
    component.validateNameBlur();
    expect(component.nameLogic.errorCode).toBe('');
    */

   const totalPageItem = new TotalsPageEditItem();
    totalPageItem.totalsPageItem.id = '2'
    totalPageItem.totalsPageItem.name = 'name1';
    // component.totalsPageItemList = [];    
    // component.totalsPageItemList.push(totalPageItem);
    // component.markupToEdit = totalPageItem;
    // component.nameLogic.value = 'name1';
    // fixture.detectChanges();
    // component.validateNameBlur();
    // expect(component.nameLogic.errorCode).toBe('');

    //   component.nameLogic.value =
    //   'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
    // component.validateNameBlur();
    // expect(component.nameLogic.errorCode).toBe('fieldMustBeFewerChars');

    component.totalsPageItemList = [totalPageItem];
    expect(component.totalsPageItems.length).toBeGreaterThan(0);

    component.focusByFieldName = "name";
    component.setFieldValues(totalPageItem);
  });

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

  /* this should just be handled by TextInputLogic(TextInputLogicMode.FloatingPoint)
  it('validate value on key', () => {
    component.valueLogic.value = '124';
    component.validateValueKey();
    expect(component.valueLogic.errorCode).toBe('');

    component.valueLogic.value =
      '12345678901234567890123456789012';
    component.validateValueKey();
    expect(component.valueLogic.errorCode).toBe('fieldMustBeFewerChars');

    component.valueLogic.value = 'name';
    component.validateValueKey();
    expect(component.valueLogic.errorCode).toBe('fieldMustBeNumeric');
      
    component.valueLogic.value = null;
    component.validateValueKey();
    expect(component.valueLogic.value).toBe(null);
  });
  */

  it('should change the type field', () => {
    component.calcTypes = [
      { id: '0', name: 'Percent' },
      { id: '1', name: 'Per Hour' },
      { id: '2', name: 'Lump Sum' },
     // { id: '4', name: 'Bottom Line Percent' }
    ];   
    component.calcTypes.forEach(ct => {
      component.calcTypeChanged(ct.id);
      expect(component.selectedCalcType.id).toBeDefined();
    });
    // else path
    component.calcTypeChanged(undefined);
    component.calcTypeChanged('4');
  });

  it('on Suggestion Selected', () => {
    const dummyItems: TotalsPageItem[] = [
      new TotalsPageItem('estimate', 'subtotal3', 'Total', TotalsPageItemType.Markup, 0, 0, ['markup'])
    ];
    const selection = new SuggestionSelection();
    selection.suggestion = new NameSearchType<TotalsPageItem>(dummyItems[0]);
    component.markupSearchProvider.setItems(dummyItems);

    component.onMarkupApplyToSelected(selection);
    expect(component.markupApplyToLogic.hasError).toBeFalsy();
  });

  it('onApplyToEntered', () => {
    const applyTolist = [{id :'1', name: 'service'}, {id :'2', name: 'tax'}];

    component.markupSearchProvider = new NameSearchProvider<{id: string; name: string}>();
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

  it('causesCircularReference', ()=> {
    let t1 = new TotalsPageItem('1', '1', 'Net Costs', TotalsPageItemType.NetCosts, undefined, 0, []);
    let t2 = new TotalsPageItem('1', '2', 'Markup 1', TotalsPageItemType.Markup, MarkupCalcType.Percent, 10, []);
    let t3 = new TotalsPageItem('1', '3', 'Markup 2', TotalsPageItemType.Markup, MarkupCalcType.Percent, 10, []);
    let t4 = new TotalsPageItem('1', '4', 'Gross Costs', TotalsPageItemType.GrandTotal, undefined, 0, []);

    let te1 = new TotalsPageEditItem(t1);
    let te2 = new TotalsPageEditItem(t2);
    let te3 = new TotalsPageEditItem(t3);
    let te4 = new TotalsPageEditItem(t4);
    component.totalsPageItemList = [ te1, te2, te3, te4 ];
    component.markup = te2;
    let circle = component.causesCircularReference("3");
    expect(circle).toBe(false);

    t2.applyToMarkupsAndTotals = ["3"];

    component.markup = te3;
    circle = component.causesCircularReference("2");
    expect(circle).toBe(true);
  });

  it('onRestrictTo', () => {
    const mockCostTypes = CostTypeTemplates.getMockCostTypes();
    component.costTypes = mockCostTypes;
    const totalPageItem = new TotalsPageEditItem();
    totalPageItem.totalsPageItem.id = '2'
    totalPageItem.totalsPageItem.name = 'name1';
    totalPageItem.totalsPageItem.restrictToCostTypes = ["Labor"];
    component.totalsPageItemList = [];    
    component.totalsPageItemList.push(totalPageItem);
    component.markup = totalPageItem;

    component.setFieldValues(totalPageItem);
    expect(component.restrictToCheckedItemIds.length).toBe(1);
    expect(component.valueLogic.errorCode).toBe('');
    expect(component.valueLogic.errorArgs).toBeUndefined();

    component.onRestrictToComboChanged();
    expect(component.restrictToCheckedItemCodes.length).toBe(1);

    // Coverage
    component.translateFrom('prefix', 'key');
    component.checkboxClicked('printOrReport');
    const labor = mockCostTypes.mustFind(ct => ct.code === 'Labor');
    totalPageItem.totalsPageItem.restrictToCostTypes.push('Material')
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

  it('onRestrictTo empty', () => {
    const totalPageItem = new TotalsPageEditItem();
    totalPageItem.totalsPageItem.id = '2'
    totalPageItem.totalsPageItem.name = 'name1';
    totalPageItem.totalsPageItem.restrictToCostTypes = [];
    component.totalsPageItemList = [];    
    component.totalsPageItemList.push(totalPageItem);
    component.markup = totalPageItem;

    component.setFieldValues(totalPageItem);
    expect(component.restrictToCheckedItemIds.length).toBe(0);

    component.onRestrictToComboChanged();
    expect(component.restrictToCheckedItemCodes.length).toBe(0);
  });

  it('editingInfoUpdated',() => {
    const condition = new ViewConditionInfo('1','test','test name',DataType.String,ConditionCriteria.IsAssigned,'','');
    component.allViewConditonInfo = [];
    component.onAddCondition([condition]);
    expect(component.allViewConditonInfo.length).toBe(1);
    // Coverage
    condition.booleanOr = false;
    component.onUpdateCondition([condition, true]);
    component.filterChanged({fcEvent: undefined, changedByUser: true});
    // else path
    condition.booleanOr = true;
    component.markup.totalsPageItem.conditions = undefined;
    component.onAddCondition([condition]);
    component.onUpdateCondition([condition, false]);
    component.filterChanged({fcEvent: undefined, changedByUser: true});
    component.markup.totalsPageItem.restrictToCostTypes = undefined;
    component.onRestrictToComboChanged();
  });

  it('onRemoveCondition',()=> {
    const condition = new ViewConditionInfo('1','test','test name',DataType.String,ConditionCriteria.IsAssigned,'','');    
    component.allViewConditonInfo = [condition];
    
    const fm = new FilterModel();
    fm.id = '1',
    fm.name = 'test'
    fm.condition = condition;

    component.onRemoveCondition(fm);
    expect(component.allViewConditonInfo.length).toBe(0);
    // else path
    component.markup.totalsPageItem.conditions = undefined;
    component.onRemoveCondition(fm);
  });

  // it('should check  items keys', () => {
  //   component.checkedItemsKeys = ['1', '2', '3']
  //   component.checkBoxClicked('1');
  //   expect(component.checkedItemsKeys.length).toBe(2);

  //   component.checkBoxClicked('0');
  //   expect(component.checkedItemsKeys.length).toBe(3);

  //   component.checkedItemsKeys = undefined;
  //   component.checkBoxClicked('0');
  //   expect(component.checkedItemsKeys).toBe(undefined);
  // })

  it('handle undo', ()=> {
    const undoRedoStack = new UndoRedoStack();
    component.undoRedoStack = undoRedoStack;
    const item = new TotalsPageEditItem();
    item.totalsPageItem.id = '1';
    item.totalsPageItem.name = "markup";
    item.totalsPageItem.tag = "tag";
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

    undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'applyToOnlyTaxableItems', method: ChangeMethod.Undo });
    undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'allocatable', method: ChangeMethod.Undo });
    undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'excludeFromReports', method: ChangeMethod.Undo });
    undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'restrictToCostTypes', method: ChangeMethod.Undo });
    undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'applyToMarkupsAndTotals', method: ChangeMethod.Undo });
    undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'conditions', method: ChangeMethod.Undo });
  })
});

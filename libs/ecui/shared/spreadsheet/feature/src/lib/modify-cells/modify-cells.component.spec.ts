import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModifyCellsComponent } from './modify-cells.component';
import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { HttpClientModule } from '@angular/common/http';
import { ModifyCellsCellData } from './modify-cells-cell-data';
import { ModifyCellsOperation, ModifyCellsState } from './modify-cells-state';
import {
  KeyboardEventKey,
  ModalAdapter,
  TestHelper,
  TextInputLogic,
  TextInputLogicMode,
  UiCommonModule,
  UnitSearchProvider,
} from '@hcworkspace/ecui/ui-common';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

describe(ModifyCellsComponent.name, () => {
  let component: ModifyCellsComponent;
  let fixture: ComponentFixture<ModifyCellsComponent>;

  const modal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
  const modifyCellsModalAdapter = new ModalAdapter('modifyCells', modal); // TODOSS replace string with ModalAdapterIds.ModifyCells when available (circular dependency)

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ModifyCellsComponent,
        FormsModule,
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
      ],
      declarations: [],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ModifyCellsComponent);
    component = fixture.componentInstance;
    component.id = 'modify-cells-component-id';

    component.modifyCellsState = new ModifyCellsState();
    component.modifyCellsState.modalAdapter = modifyCellsModalAdapter;

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('init', () => {
    it('should assign the provided state and populate operationSource when called with String dataType', () => {
      const state = new ModifyCellsState();
      state.modalAdapter = modifyCellsModalAdapter;
      state.dataType = DataType.String;
      state.operations = [
        ModifyCellsOperation.Replace,
        ModifyCellsOperation.PrefixText,
        ModifyCellsOperation.PostfixText,
      ];

      component.init(state);
      fixture.detectChanges();

      expect(component.modifyCellsState).toBe(state);
      expect(component.operationSource.length).toBe(state.operations.length);
      expect(component.selectedOperationId).toBe(ModifyCellsOperation.Replace);
      expect(component.isPercentOperation).toBe(false);
      expect(component.isStringData).toBe(true);
      expect(component.okDisabled).toBe(false);
    });

    it('should set isStringData to false and use maxLengthNumberText when dataType is Number', () => {
      const state = new ModifyCellsState();
      state.modalAdapter = modifyCellsModalAdapter;
      state.dataType = DataType.Number;
      state.operations = [ModifyCellsOperation.AddValue, ModifyCellsOperation.MultiplyBy];

      component.init(state);

      expect(component.isStringData).toBe(false);
      expect(component.maxLengthInputText).toBe(FormatParse.maxLengthNumberText);
    });
  });

  describe('okDisabled', () => {
    it('should return true when showContentErrorMessage is true', () => {
      component.showContentErrorMessage = true;
      expect(component.okDisabled).toBe(true);
    });

    it('should return true when textInputLogic has an error', () => {
      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = '123';
      expect(component.okDisabled).toBe(true);
    });

    it('should return true when dataType is Number and value is falsy', () => {
      component.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPointOrUndefined);
      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = '';
      component.modifyCellsState.dataType = DataType.Number;
      component.textInputLogic.setValueDirect(0);
      expect(component.okDisabled).toBe(true);
    });

    it('should return true when dataType is String, operation is PrefixText, and value is empty', () => {
      component.textInputLogic = new TextInputLogic(TextInputLogicMode.Text);
      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = '';
      component.modifyCellsState.dataType = DataType.String;
      component.modifyCellsState.operation = ModifyCellsOperation.PrefixText;
      component.textInputLogic.setValueDirect('');
      expect(component.okDisabled).toBe(true);
    });

    it('should return false when dataType is String and operation is Replace with empty value', () => {
      component.textInputLogic = new TextInputLogic(TextInputLogicMode.Text);
      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = '';
      component.modifyCellsState.dataType = DataType.String;
      component.modifyCellsState.operation = ModifyCellsOperation.Replace;
      component.textInputLogic.setValueDirect('');
      expect(component.okDisabled).toBe(false);
    });
  });

  describe('createModalStyle', () => {
    it('should return a style object with correct width, height, left and top when given dimensions', () => {
      const style = component.createModalStyle(100, 200);
      expect(style.width).toBe('100px');
      expect(style.height).toBe('200px');
      expect(style.left).toBe('calc(50% - 50px)');
      expect(style.top).toBe('calc(50% - 100px)');
    });
  });

  describe('setModalStyle', () => {
    it('should apply dialogWidth and dialogHeight to cssStyle when showContentErrorMessage is false', () => {
      component.showContentErrorMessage = false;
      component.setModalStyle();
      expect(component.modifyCellsState.modalAdapter.cssStyle.width).toBe(component.dialogWidth + 'px');
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight + 'px');
    });

    it('should use dialogHeight2 for cssStyle height when showContentErrorMessage is true', () => {
      component.showContentErrorMessage = true;
      component.setModalStyle();
      expect(component.modifyCellsState.modalAdapter.cssStyle.width).toBe(component.dialogWidth + 'px');
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight2 + 'px');
    });
  });

  describe('validateModifyNumberResults', () => {
    it('should return no error when the result is a valid number', () => {
      const fieldInfo = new FieldInfo('test1', 'Test 1', DataType.Number);
      const selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo)];
      selectedCells[0].value = 100;

      const results = component.validateModifyNumberResults(selectedCells, ModifyCellsOperation.MultiplyBy, 44);

      expect(results.errorKey).toBeFalsy();
    });

    it('should return isNanResult error when the calculated result is NaN', () => {
      const fieldInfo = new FieldInfo('test1', 'Test 1', DataType.Number);
      const selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo)];
      selectedCells[0].value = 100;

      const results = component.validateModifyNumberResults(selectedCells, ModifyCellsOperation.MultiplyBy, NaN);

      expect(results.errorKey).toBe('messages.isNanResult');
    });

    it('should return greaterThanMaxResult error when result exceeds the maximum allowed value', () => {
      const fieldInfo = new FieldInfo('test1', 'Test 1', DataType.Number);
      const selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo)];
      selectedCells[0].value = 100;

      const results = component.validateModifyNumberResults(
        selectedCells,
        ModifyCellsOperation.MultiplyBy,
        FormatParse.maxNumber
      );

      expect(results.errorKey).toBe('messages.greaterThanMaxResult');
    });

    it('should return lessThanMinResult error when result is below the minimum allowed value', () => {
      const fieldInfo = new FieldInfo('test1', 'Test 1', DataType.Number);
      const selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo)];
      selectedCells[0].value = 100;

      const results = component.validateModifyNumberResults(
        selectedCells,
        ModifyCellsOperation.MultiplyBy,
        FormatParse.minNumber
      );

      expect(results.errorKey).toBe('messages.lessThanMinResult');
    });
  });

  describe('validateModifyStringResults', () => {
    it('should return no error when the resulting string is within the max length', () => {
      const fieldInfo = new FieldInfo('test1', 'Test 1', DataType.String);
      fieldInfo.maxLengthOrValue = 10;
      const selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo)];
      selectedCells[0].value = 'test1';

      const results = component.validateModifyStringResults(selectedCells, ModifyCellsOperation.Replace, 'test3');

      expect(results.errorKey).toBeFalsy();
    });

    it('should return textIsTooLong error when the resulting string exceeds the max length', () => {
      const fieldInfo = new FieldInfo('test1', 'Test 1', DataType.String);
      fieldInfo.maxLengthOrValue = 10;
      const selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo)];
      selectedCells[0].value = 'test1';

      const results = component.validateModifyStringResults(
        selectedCells,
        ModifyCellsOperation.Replace,
        'test3test3test3'
      );

      expect(results.errorKey).toBe('messages.textIsTooLong');
    });
  });

  describe('validateModifiedResults', () => {
    it('should set showContentErrorMessage to true and update modal style when string value exceeds max length', () => {
      const fieldInfo1 = new FieldInfo('test1', 'Test 1', DataType.String);
      fieldInfo1.maxLengthOrValue = 10;
      component.modifyCellsState.selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo1)];
      component.modifyCellsState.selectedCells[0].value = 'test1';
      component.modifyCellsState.operation = ModifyCellsOperation.Replace;
      component.modifyCellsState.value = 'test3test3test3';
      component.isStringData = true;

      component.validateModifiedResults();

      expect(component.showContentErrorMessage).toBe(true);
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight2 + 'px');
    });

    it('should set showContentErrorMessage to true and update modal style when number operation results in NaN', () => {
      const fieldInfo1 = new FieldInfo('test1', 'Test 1', DataType.Number);
      component.modifyCellsState.selectedCells = [new ModifyCellsCellData(1, 2, fieldInfo1)];
      component.modifyCellsState.selectedCells[0].value = 10;
      component.modifyCellsState.operation = ModifyCellsOperation.MultiplyBy;
      component.modifyCellsState.value = NaN;
      component.isStringData = false;

      component.validateModifiedResults();

      expect(component.showContentErrorMessage).toBe(true);
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight2 + 'px');
    });
  });

  describe('onOkClicked', () => {
    it('should call confirmClicked on the modal adapter when okDisabled is false', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'confirmClicked');

      component.onOkClicked();

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not call confirmClicked when okDisabled is true', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'confirmClicked');
      component.showContentErrorMessage = true;

      component.onOkClicked();

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onCancelClicked', () => {
    it('should call cancelClicked and reset showContentErrorMessage when invoked', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'cancelClicked');
      component.showContentErrorMessage = true;

      component.onCancelClicked();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(component.showContentErrorMessage).toBe(false);
    });
  });

  describe('onSkipCheckboxClicked', () => {
    it('should toggle skipEmptyCells from false to true when called', () => {
      component.skipEmptyCells = false;
      component.onSkipCheckboxClicked();

      expect(component.skipEmptyCells).toBe(true);
    });

    it('should toggle skipEmptyCells from true to false when called', () => {
      component.skipEmptyCells = true;
      component.onSkipCheckboxClicked();

      expect(component.skipEmptyCells).toBe(false);
    });
  });

  describe('onKeyUpInput', () => {
    it('should invoke confirmClicked when Enter key is pressed and okDisabled is false', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'confirmClicked');
      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;

      component.onKeyUpInput(eventEnter);

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not invoke confirmClicked when a non-Enter key is pressed', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'confirmClicked');
      const eventF1 = { key: KeyboardEventKey.F1 } as KeyboardEvent;

      component.onKeyUpInput(eventF1);

      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should not invoke confirmClicked when Enter is pressed but okDisabled is true', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'confirmClicked');
      component.showContentErrorMessage = true;
      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;

      component.onKeyUpInput(eventEnter);

      expect(spy).toHaveBeenCalledTimes(0);
    });
  });

  describe('onKeyDown', () => {
    it('should call cancelClicked when Escape key is pressed', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'cancelClicked');
      const eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;

      component.onKeyDown(eventEscape);

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not call cancelClicked when a non-Escape key is pressed', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, 'cancelClicked');
      const eventF1 = { key: KeyboardEventKey.F1 } as KeyboardEvent;

      component.onKeyDown(eventF1);

      expect(spy).toHaveBeenCalledTimes(0);
    });
  });

  describe('onInputTextChanged', () => {
    it('should reset showContentErrorMessage and update modal style when it was true', () => {
      component.showContentErrorMessage = true;

      component.onInputTextChanged();

      expect(component.showContentErrorMessage).toBe(false);
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight + 'px');
    });

    it('should not update modal style when showContentErrorMessage is already false', () => {
      component.showContentErrorMessage = false;
      const sentinelStyle = { width: '0px' } as any;
      component.modifyCellsState.modalAdapter.cssStyle = sentinelStyle;

      component.onInputTextChanged();

      expect(component.modifyCellsState.modalAdapter.cssStyle).toBe(sentinelStyle);
      expect(component.showContentErrorMessage).toBe(false);
    });
  });

  describe('onAutoCompleteSelected', () => {
    it('should reset showContentErrorMessage and update modal style when it was true', () => {
      component.showContentErrorMessage = true;

      component.onAutoCompleteSelected(undefined);

      expect(component.showContentErrorMessage).toBe(false);
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight + 'px');
    });

    it('should not update modal style when showContentErrorMessage is already false', () => {
      component.showContentErrorMessage = false;
      const sentinelStyle = { width: '0px' } as any;
      component.modifyCellsState.modalAdapter.cssStyle = sentinelStyle;

      component.onAutoCompleteSelected(undefined);

      expect(component.modifyCellsState.modalAdapter.cssStyle).toBe(sentinelStyle);
      expect(component.showContentErrorMessage).toBe(false);
    });
  });

  describe('onAutoCompleteEntered', () => {
    it('should clear error code when the entered value matches a search provider item', () => {
      const unitSearchProvider = new UnitSearchProvider();
      unitSearchProvider.setItems([{ code: 'ft' }, { code: 'sqft' }]);
      component.modifyCellsState.searchProvider = unitSearchProvider;

      component.textInputLogic.setValueDirect('ft');
      component.onAutoCompleteEntered();

      expect(component.textInputLogic.errorCode).toBeFalsy();
    });

    it('should set noMatchesFound error code when the entered value does not match any search provider item', () => {
      const unitSearchProvider = new UnitSearchProvider();
      unitSearchProvider.setItems([{ code: 'ft' }, { code: 'sqft' }]);
      component.modifyCellsState.searchProvider = unitSearchProvider;

      component.textInputLogic.setValueDirect('cuft');
      component.onAutoCompleteEntered();

      expect(component.textInputLogic.errorCode).toBeTruthy();
    });
  });

  describe('onOperationChanged', () => {
    it('should update the operation on state and not modify modal style when showContentErrorMessage is false', () => {
      component.modifyCellsState.operation = ModifyCellsOperation.Replace;
      component.showContentErrorMessage = false;
      const sentinelStyle = { width: '0px' } as any;
      component.modifyCellsState.modalAdapter.cssStyle = sentinelStyle;

      component.onOperationChanged(ModifyCellsOperation.AddValue);

      expect(component.modifyCellsState.operation).toBe(ModifyCellsOperation.AddValue);
      expect(component.modifyCellsState.modalAdapter.cssStyle).toBe(sentinelStyle);
    });

    it('should reset showContentErrorMessage and update modal style when it was true', () => {
      component.modifyCellsState.operation = ModifyCellsOperation.Replace;
      component.showContentErrorMessage = true;

      component.onOperationChanged(ModifyCellsOperation.AddValue);

      expect(component.modifyCellsState.operation).toBe(ModifyCellsOperation.AddValue);
      expect(component.showContentErrorMessage).toBe(false);
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight + 'px');
    });
  });
});

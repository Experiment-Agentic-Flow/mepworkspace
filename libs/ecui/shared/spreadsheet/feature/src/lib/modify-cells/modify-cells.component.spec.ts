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
import { KeyboardEventKey, ModalAdapter, TestHelper, TextInputLogic, TextInputLogicMode, UiCommonModule, UnitSearchProvider } from '@hcworkspace/ecui/ui-common';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

describe(ModifyCellsComponent.name, () => {
  let component: ModifyCellsComponent;
  let fixture: ComponentFixture<ModifyCellsComponent>;

  const modal = { show: () => {}, hide: () => {}, init: (data: any) => {} };
  const modifyCellsModalAdapter = new ModalAdapter("modifyCells", modal); // TODOSS replace string with ModalAdapterIds.ModifyCells when available (circular dependency)

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [ModifyCellsComponent, FormsModule, RouterTestingModule, UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        HttpClientModule
      ],
      declarations:[],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModifyCellsComponent);
    component = fixture.componentInstance;
    component.id = 'modify-cells-component-id';

    component.modifyCellsState = new ModifyCellsState();
    component.modifyCellsState.modalAdapter = modifyCellsModalAdapter;

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('init', () => {
    it('should init', () => {
      component.modifyCellsState.dataType = DataType.String;
      component.modifyCellsState.operations = [ModifyCellsOperation.Replace, ModifyCellsOperation.PrefixText, ModifyCellsOperation.PostfixText];

      component.init(component.modifyCellsState);
      fixture.detectChanges();

      expect(component.modifyCellsState).toBe(component.modifyCellsState);

      expect(component.operationSource.length).toBe(component.modifyCellsState.operations.length);
      expect(component.selectedOperationId).toBe(ModifyCellsOperation.Replace);
      expect(component.isPercentOperation).toBe(false);
      expect(component.okDisabled).toBe(false);
    });
  });

  describe('okDisabled', () => {
    it('should okDisabled', () => {
      component.showContentErrorMessage = true;
      expect(component.okDisabled).toBe(true);

      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = "123";
      expect(component.okDisabled).toBe(true);

      component.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPointOrUndefined);
      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = "";
      component.modifyCellsState.dataType = DataType.Number;
      component.textInputLogic.setValueDirect(0);
      expect(component.okDisabled).toBe(true);

      component.textInputLogic = new TextInputLogic(TextInputLogicMode.Text);
      component.showContentErrorMessage = false;
      component.textInputLogic.errorCode = "";
      component.modifyCellsState.dataType = DataType.String;
      component.modifyCellsState.operation = ModifyCellsOperation.PrefixText;
      component.textInputLogic.setValueDirect("");
      expect(component.okDisabled).toBe(true);

      component.modifyCellsState.operation = ModifyCellsOperation.Replace;
      expect(component.okDisabled).toBe(false);
    });
  });

  describe('createModalStyle', () => {
    it('should createModalStyle', () => {
      const style = component.createModalStyle(100, 200);
      expect(style.width).toBe("100px");
      expect(style.height).toBe("200px");
    });
  });

  describe('setModalStyle', () => {
    it('should setModalStyle', () => {
      component.setModalStyle();
      expect(component.modifyCellsState.modalAdapter.cssStyle.width).toBe(component.dialogWidth + "px");
      expect(component.modifyCellsState.modalAdapter.cssStyle.height).toBe(component.dialogHeight + "px");
    });
  });

  describe('validateModifyNumberResults', () => {
    it('should validateModifyNumberResults', () => {
      let fieldInfo = new FieldInfo("test1", "Test 1", DataType.Number);
      let selectedCells = [new ModifyCellsCellData(1,2, fieldInfo)];
      selectedCells[0].value = 100;
      let results = component.validateModifyNumberResults(selectedCells, ModifyCellsOperation.MultiplyBy, 44);
      expect(results.errorKey).toBeFalsy();
      results = component.validateModifyNumberResults(selectedCells, ModifyCellsOperation.MultiplyBy, NaN);
      expect(results.errorKey).toBe("messages.isNanResult");
      results = component.validateModifyNumberResults(selectedCells, ModifyCellsOperation.MultiplyBy, FormatParse.maxNumber);
      expect(results.errorKey).toBe("messages.greaterThanMaxResult");
      results = component.validateModifyNumberResults(selectedCells, ModifyCellsOperation.MultiplyBy, FormatParse.minNumber);
      expect(results.errorKey).toBe("messages.lessThanMinResult");
    });
  });

  describe('validateModifyStringResults', () => {
    it('should validateModifyStringResults', () => {
      let fieldInfo = new FieldInfo("test1", "Test 1", DataType.String);

      fieldInfo.maxLengthOrValue = 10;

      let selectedCells = [new ModifyCellsCellData(1,2, fieldInfo)];
      selectedCells[0].value = "test1";

      let results = component.validateModifyStringResults(selectedCells, ModifyCellsOperation.Replace, "test3");
      expect(results.errorKey).toBeFalsy();
      results = component.validateModifyStringResults(selectedCells, ModifyCellsOperation.Replace, "test3test3test3");
      expect(results.errorKey).toBe("messages.textIsTooLong");
    });
  });

  describe('validateModifiedResults', () => {
    it('should validateModifiedResults', () => {
      let fieldInfo1 = new FieldInfo("test1", "Test 1", DataType.String);

      fieldInfo1.maxLengthOrValue = 10;

      component.modifyCellsState.selectedCells = [new ModifyCellsCellData(1,2, fieldInfo1)];
      component.modifyCellsState.selectedCells[0].value = "test1";
      component.modifyCellsState.operation = ModifyCellsOperation.Replace;
      component.modifyCellsState.value = "test3test3test3";
      component.isStringData = true;

      component.validateModifiedResults();
      expect(component.showContentErrorMessage).toBe(true);
    });

    it('should validateModifiedResults', () => {
      let fieldInfo1 = new FieldInfo("test1", "Test 1", DataType.Number);

      component.modifyCellsState.selectedCells = [new ModifyCellsCellData(1,2, fieldInfo1)];
      component.modifyCellsState.selectedCells[0].value = 10;
      component.modifyCellsState.operation = ModifyCellsOperation.MultiplyBy;
      component.modifyCellsState.value = NaN;
      component.isStringData = false;

      component.validateModifiedResults();
      expect(component.showContentErrorMessage).toBe(true);
    });
  });

  describe('onOkClicked', () => {
    it('should onOkClicked', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, "confirmClicked");
      component.onOkClicked();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onCancelClicked', () => {
    it('should onCancelClicked', () => {
      const spy = jest.spyOn(component.modifyCellsState.modalAdapter, "cancelClicked");
      component.onCancelClicked();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onSkipCheckboxClicked', () => {
    it('should onSkipCheckboxClicked', () => {
      component.skipEmptyCells = false;
      component.onSkipCheckboxClicked();

      expect(component.skipEmptyCells).toBe(true);
    });
  });

  describe('onKeyUpInput', () => {
    it('should onKeyUpInput', () => {
      const eventEnter = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      const eventF1 = { key: KeyboardEventKey.F1 } as KeyboardEvent;
      const spy = jest.spyOn(component, "onOkClicked");

      component.onKeyUpInput(eventF1);
      expect(spy).toHaveBeenCalledTimes(0);

      component.onKeyUpInput(eventEnter);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onKeyDown', () => {
    it('should onKeyDown', () => {
      const eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      const eventF1 = { key: KeyboardEventKey.F1 } as KeyboardEvent;
      const spy = jest.spyOn(component, "onCancelClicked");

      component.onKeyDown(eventF1);
      expect(spy).toHaveBeenCalledTimes(0);

      component.onKeyDown(eventEscape);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onInputTextChanged', () => {
    it('should onInputTextChanged', () => {
      const spy = jest.spyOn(component, "setModalStyle");

      component.showContentErrorMessage = false;
      component.onInputTextChanged();
      expect(spy).toHaveBeenCalledTimes(0);

      component.showContentErrorMessage = true;
      component.onInputTextChanged();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onAutoCompleteSelected', () => {
    it('should onAutoCompleteSelected', () => {
      const spy = jest.spyOn(component, "setModalStyle");

      component.showContentErrorMessage = false;
      component.onAutoCompleteSelected(undefined);
      expect(spy).toHaveBeenCalledTimes(0);

      component.showContentErrorMessage = true;
      component.onAutoCompleteSelected(undefined);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onAutoCompleteEntered', () => {
    it('should onAutoCompleteEntered', () => {
      let unitSearchProvider = new UnitSearchProvider();
      unitSearchProvider.setItems([ {code: "ft"}, {code: "sqft"} ]);
      component.modifyCellsState.searchProvider = unitSearchProvider;

      component.textInputLogic.setValueDirect("ft");
      component.onAutoCompleteEntered();
      expect(component.textInputLogic.errorCode).toBeFalsy();

      component.textInputLogic.setValueDirect("cuft");
      component.onAutoCompleteEntered();
      expect(component.textInputLogic.errorCode).toBeTruthy();
    });
  });

  describe('onOperationChanged', () => {
    it('should onOperationChanged', () => {
      const spy = jest.spyOn(component, "setModalStyle");
      component.modifyCellsState.operation = ModifyCellsOperation.Replace;

      component.showContentErrorMessage = false;
      component.onOperationChanged(ModifyCellsOperation.AddValue);
      expect(component.modifyCellsState.operation).toBe(ModifyCellsOperation.AddValue);
      expect(spy).toHaveBeenCalledTimes(0);

      component.showContentErrorMessage = true;
      component.onOperationChanged(ModifyCellsOperation.Replace);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});

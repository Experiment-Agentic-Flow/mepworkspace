import { Component, Input, AfterViewChecked, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoModule } from '@jsverse/transloco';
import { SearchProvider, SuggestionSelection, TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FocusHelper, FormatParse, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ModifyCellsCellData } from './modify-cells-cell-data';
import { ModifyCellsConfirmResult } from './modify-cells-confirm-result';
import { ModifyCellsOperation, ModifyCellsState } from './modify-cells-state';
import { ModifyCellsUtils } from './modify-cells-utils';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'modify-cells',
  templateUrl: './modify-cells.component.html',
  styleUrls: ['./modify-cells.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoModule, UiCommonModule, FormsModule],
})
export class ModifyCellsComponent implements OnDestroy, AfterViewChecked {
  readonly dialogWidth = 350;
  readonly dialogHeight = 310;
  readonly dialogHeight2 = 410;

  @Input() id: string;

  private translationLanguageChanged: TranslationLanguageChanged;
  public operationSource: { id: string; name: string }[];

  modifyCellsState = new ModifyCellsState();
  textInputLogic = new TextInputLogic();

  skipEmptyCells: boolean;
  isStringData = false;
  showContentErrorMessage = false;
  contentErrorMessage: string;

  get searchProvider(): SearchProvider {
    return this.modifyCellsState?.searchProvider;
  }

  maxLengthInputText: number = 0;
  focusHelper = new FocusHelper();

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  translate(key: string, params?: Record<string, unknown>): string {
    return this.translation.translate('spreadsheet.modifyCells.' + key, params);
  }

  languageChanged() {
    this.loadOperationSource(this.modifyCellsState.operations);
  }

  createModalStyle(width: number, height: number) {
    const style = {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };

    return style;
  }

  setModalStyle() {
    this.modifyCellsState.modalAdapter.cssStyle = this.createModalStyle(
      this.dialogWidth,
      this.showContentErrorMessage ? this.dialogHeight2 : this.dialogHeight
    );
  }

  loadOperationSource(operations: string[]) {
    this.operationSource = [];
    operations.forEach((operation) => {
      this.operationSource.push({ id: operation, name: this.translate('operations.' + operation) });
    });
  }

  init(modifyCellsState: ModifyCellsState) {
    this.modifyCellsState = modifyCellsState;
    this.setModalStyle();

    this.isStringData = this.modifyCellsState.dataType === DataType.String;
    this.maxLengthInputText = this.isStringData
      ? this.modifyCellsState.maxLengthInputText
      : FormatParse.maxLengthNumberText;
    this.skipEmptyCells = modifyCellsState.skipEmptyCells;

    this.textInputLogic = new TextInputLogic(
      this.isStringData ? TextInputLogicMode.Text : TextInputLogicMode.FloatingPointOrUndefined
    );
    if (this.isStringData) {
      this.textInputLogic.setInitialValue('');
    }

    this.loadOperationSource(this.modifyCellsState.operations);

    const elementId = this.id + '-input';
    this.focusHelper.requestFocusAndSelectOnId(elementId);
  }

  get selectedOperationId(): string {
    return this.modifyCellsState.operation;
  }

  get isPercentOperation(): boolean {
    return this.modifyCellsState.operation === ModifyCellsOperation.AddPercentage;
  }

  get okDisabled(): boolean {
    if (this.showContentErrorMessage) {
      return true;
    }

    if (this.textInputLogic?.hasError) {
      return true;
    }

    if (this.modifyCellsState.dataType === DataType.Number && !this.textInputLogic.value) {
      return true;
    }

    if (
      this.modifyCellsState.dataType === DataType.String &&
      this.modifyCellsState.operation !== ModifyCellsOperation.Replace &&
      !this.textInputLogic.value
    ) {
      return true;
    }

    return false;
  }

  validateModifiedResults() {
    let results = { errorKey: '', errorArgs: {} };
    if (this.isStringData) {
      let operationValue = typeof this.modifyCellsState.value === 'string' ? this.modifyCellsState.value : '';
      results = this.validateModifyStringResults(
        this.modifyCellsState.selectedCells,
        this.modifyCellsState.operation,
        operationValue
      );
    } else {
      const operationValue = typeof this.modifyCellsState.value === 'number' ? this.modifyCellsState.value : 0;
      results = this.validateModifyNumberResults(
        this.modifyCellsState.selectedCells,
        this.modifyCellsState.operation,
        operationValue
      );
    }

    if (results.errorKey) {
      this.contentErrorMessage = this.translate(results.errorKey, results.errorArgs);
      this.showContentErrorMessage = true;
      this.setModalStyle();
    }
  }

  validateModifyNumberResults(
    selectedCells: ModifyCellsCellData[],
    operation: ModifyCellsOperation,
    operationValue: number
  ): { errorKey: string; errorArgs: object } {
    const results = { errorKey: '', errorArgs: {} };

    for (const cell of selectedCells) {
      const oldValue = typeof cell.value === 'number' ? cell.value : 0;
      const newValue = ModifyCellsUtils.getModifiedNumberValue(operation, operationValue, oldValue);

      let limitValueAsText = '';
      if (isNaN(newValue)) {
        results.errorKey = 'messages.isNanResult';
      } else if (newValue > FormatParse.maxNumber) {
        results.errorKey = 'messages.greaterThanMaxResult';
        limitValueAsText = FormatParse.getFormattedNumberText(FormatParse.maxNumber, 'V20:S+');
      } else if (newValue < FormatParse.minNumber) {
        results.errorKey = 'messages.lessThanMinResult';
        limitValueAsText = FormatParse.getFormattedNumberText(FormatParse.minNumber, 'V20:S+');
      }

      if (results.errorKey) {
        results.errorArgs = {
          fieldName: cell.fieldDisplayName,
          rowNumber: cell.rowIndex + 1,
          limitValue: limitValueAsText,
        };
        break;
      }
    }

    return results;
  }

  validateModifyStringResults(
    selectedCells: ModifyCellsCellData[],
    operation: ModifyCellsOperation,
    operationValue: string
  ): { errorKey: string; errorArgs: object } {
    const results = { errorKey: '', errorArgs: {} };

    for (const cell of selectedCells) {
      const oldValue = typeof cell.value === 'string' ? cell.value : '';
      const newValue = ModifyCellsUtils.getModifiedStringValue(operation, operationValue, oldValue);

      if (cell.maxLength && newValue.length > cell.maxLength) {
        results.errorKey = 'messages.textIsTooLong';
        results.errorArgs = { fieldName: cell.fieldDisplayName, rowNumber: cell.rowIndex + 1 };
        break;
      }
    }

    return results;
  }

  onOkClicked() {
    this.modifyCellsState.value = this.isStringData
      ? this.textInputLogic.value
      : this.textInputLogic.floatingPointValue;
    this.validateModifiedResults();

    if (!this.okDisabled) {
      const result = new ModifyCellsConfirmResult(
        this.modifyCellsState.operation,
        this.modifyCellsState.value,
        this.skipEmptyCells
      );
      this.modifyCellsState.modalAdapter.confirmClicked(result);
    }
  }

  onCancelClicked() {
    this.showContentErrorMessage = false;
    this.setModalStyle();
    this.modifyCellsState.modalAdapter.cancelClicked();
  }

  onSkipCheckboxClicked() {
    this.skipEmptyCells = !this.skipEmptyCells;
  }

  onOperationChanged(key: string) {
    const elementId = this.id + '-input';
    this.modifyCellsState.operation = key as ModifyCellsOperation;
    this.focusHelper.requestFocusAndSelectOnId(elementId);
    if (this.showContentErrorMessage) {
      this.showContentErrorMessage = false;
      this.setModalStyle();
    }
  }

  // Don't handle editingComplete in template since it may be fired up during focusout
  onKeyUpInput(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter && !this.okDisabled) {
      this.onOkClicked();
    }
  }

  onAutoCompleteSelected(selected: SuggestionSelection) {
    if (this.showContentErrorMessage) {
      this.showContentErrorMessage = false;
      this.setModalStyle();
    }
  }

  onAutoCompleteEntered() {
    this.textInputLogic.errorCode = '';
    if (this.textInputLogic.hasValue) {
      const value = this.searchProvider.getEnteredValue(this.textInputLogic.value);
      if (!value) {
        this.textInputLogic.errorCode = 'noMatchesFound';
      }
    }
  }

  onInputTextChanged() {
    if (this.showContentErrorMessage) {
      this.showContentErrorMessage = false;
      this.setModalStyle();
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) {
      this.onCancelClicked();
    }
  }
}

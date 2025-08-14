import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { ModifyCellsOperation, ModifyCellsState } from './modify-cells-model';

@Component({
  selector: 'modify-cells',
  templateUrl: './modify-cells.component.html',
  styleUrls: [
    './modify-cells.component.css',
    '../../../../../../ui-common/src/lib/components/modals/bs-modal.css'
  ],
  standalone: false
})
export class ModifyCellsComponent implements OnDestroy {

  @Input() id: string;

  private translationLanguageChanged: TranslationLanguageChanged;
  public operationSource: { id: string, name: string}[];
  
  modifyCellsState = new ModifyCellsState();
  textInputLogic: TextInputLogic;

  modifyIsNotAllowed = false;
  showOperationDropList = false;
  showTextInput = false;
  showSkipEmptyCellsCheckbox = false;
  messageNotAllowed: string;
  messageReason: string;
  skipEmptyCells: boolean;
  isStringData = false;
  maxLengthInputText: number = ViewColumnInfo.constraints.label.maxLength;

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  translate(key: string): string {
    return this.translation.translate("spreadsheet.modifyCells." + key);
  }

  languageChanged() {
    this.loadOperationSource(this.modifyCellsState.operations);
    this.loadMessages();
  }

  loadMessages() {
    const keyPath = "spreadsheet.modifyCells.messages.";
    if (this.modifyIsNotAllowed) {
      const messageArgs = { 
        rowNumber: this.modifyCellsState.notAllowedRowNumber, 
        fieldName: this.modifyCellsState.notAllowedFieldName, 
        rowNumber2: this.modifyCellsState.notAllowedRowNumber2, 
        fieldName2: this.modifyCellsState.notAllowedFieldName2
      };
      this.messageNotAllowed = this.translation.translate(keyPath + "notAllowed");

      this.messageReason = this.translation.translate(keyPath + this.modifyCellsState.modifyCellsNotAllowedError, messageArgs);
    }
  }

  loadOperationSource(operations: string[]) {
    const labelKeyPath = "spreadsheet.modifyCells.operations.";
    this.operationSource = [];
    operations.forEach((operation) => {
      this.operationSource.push({id: operation, name: this.translation.translate(labelKeyPath + operation)});
    });
  }

  init(modifyCellsState: ModifyCellsState) {
    this.modifyCellsState = modifyCellsState;
    this.isStringData = this.modifyCellsState.dataType === DataType.String;
    this.skipEmptyCells = modifyCellsState.skipEmptyCells;
    this.showOperationDropList = false;
    this.showTextInput = false;
    this.showSkipEmptyCellsCheckbox = false;

    this.modifyIsNotAllowed = this.modifyCellsState.notAllowed;
    this.loadMessages();

    if ( ! this.modifyIsNotAllowed) {
      this.showOperationDropList = true;
      this.showTextInput = true;
      this.showSkipEmptyCellsCheckbox = true;
      if (this.isStringData) {
        this.textInputLogic = new TextInputLogic(TextInputLogicMode.Text);
        this.textInputLogic.setInitialValue("");
      } else {
        this.textInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
        this.textInputLogic.setInitialValue(0);
      }

      this.loadOperationSource(this.modifyCellsState.operations);    
    }
  }

  get maxTextValueLength(): number {
    return this.modifyCellsState.maxTextValueLength ? this.modifyCellsState.maxTextValueLength : 300;
  }  

  get selectedOperationId(): string {
    return this.modifyCellsState.operation;
  }  

  get isPercentOperation(): boolean {
    return this.modifyCellsState.operation === ModifyCellsOperation.AddPercentage;
  }

  get showMessage1(): boolean {
    return this.modifyIsNotAllowed;
  }

  get showMessage2(): boolean {
    return this.modifyIsNotAllowed;
  }

  get message1(): string {
    return this.messageNotAllowed;
  }

  get message2(): string {
    return this.messageReason;
  }

  get okDisabled(): boolean {
    if ( ! this.showOkButton)
      return true;

    if (this.textInputLogic?.hasError)
      return true;

    if (this.modifyCellsState.dataType === DataType.Number && !this.textInputLogic.hasValue)
      return true;

    if (this.modifyCellsState.dataType === DataType.String && this.modifyCellsState.operation !== ModifyCellsOperation.Replace && !this.textInputLogic.hasValue)
      return true;

    return false;
  }

  get showOkButton(): boolean {
    return !this.modifyIsNotAllowed;
  }

  onOkClicked() {
    let value: string | number;
    
    value = this.isStringData ? this.textInputLogic.value : this.textInputLogic.floatingPointValue;

    // run pre-flight check on the data

    this.modifyCellsState.modalAdapter.confirmClicked({ operation: this.modifyCellsState.operation, skipEmptyCells: this.skipEmptyCells, value: value });
  }

  onCancelClicked() {
    this.modifyCellsState.modalAdapter.cancelClicked();
  }

  onSkipCheckboxClicked() {
    this.skipEmptyCells = !this.skipEmptyCells;
  }


  operationChanged(key: string) {
    this.modifyCellsState.operation = key as ModifyCellsOperation;
  }

  // Don't handle editingComplete in template since it may be fired up during focusout
  onKeyUpInput(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter && !this.okDisabled) {
      this.onOkClicked();
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) 
      this.onCancelClicked();
  }
}


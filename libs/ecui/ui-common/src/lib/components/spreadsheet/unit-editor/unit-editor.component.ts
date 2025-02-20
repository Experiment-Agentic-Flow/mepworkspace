import { Component, Input, Output, EventEmitter } from '@angular/core';
import { UnitSearchProvider, SuggestionSelection } from 'libs/ecui/ui-common/src/lib/components/autoComplete/search-providers';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod } from '../../../../../../utils-common/src/lib/components/change/change-method';

export class UnitCustomEditor {
    dataTypeId: string;
    unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
    translations: {[key: string]: string} = { placeholder: "" };
    showingDropdown = false;
}

@Component({
  // tslint:disable-next-line: component-selector
    selector: 'unit-editor',
    templateUrl: './unit-editor.component.html',
  standalone: false
})
export class UnitEditorComponent {
    @Output() editEnded = new EventEmitter<{dataItem: {id: string}, fieldName: string, value: string, method: ChangeMethod, rectypeId: string}>();
    @Output() dropdownChanged = new EventEmitter<boolean>();

    // should not have viewState passed in here
    //@Input() viewState: /*Spreadsheet*/ViewState;
    @Input() width: string;
    @Input() height: string;
    @Input() fieldName: string;

    @Input() set dataItem(dataItem: {id: string}) {
        this._dataItem = dataItem;
        const value = FieldPath.getValueFromPropertyPath(dataItem, this.fieldName);
        this.unitLogic.value = value? value.toString() : '';
    }

    @Input() set customEditor(value: UnitCustomEditor) {
        this._customEditor = value;
        if (value) {
          value.unitSearchProvider.reloadSuggestions();
          this.searchProvider = value.unitSearchProvider;
        }
    }

    private _dataItem: {id: string};
    private _customEditor: UnitCustomEditor;

    get customEditor() { return this._customEditor; }

    searchProvider: UnitSearchProvider;
    unitLogic: TextInputLogic = new TextInputLogic();

    get placeHolder(): string {
        return this.customEditor? this.customEditor.translations.placeHolder : undefined;
    }

    constructor() {
        this.unitLogic.showError = false;
    }

    onSuggestionSelected(selected: SuggestionSelection) {
        const value = this.searchProvider.getSelectedValue(selected);
        this.unitLogic.value = value;
        this.updateUnit(ChangeMethod.SelectFromList);
    }

    onSuggestionEntered(acId: string) {
        if (this.unitLogic.hasValue) {
            const value = this.searchProvider.getEnteredValue(this.unitLogic.value);
            if (!value) {
                this.unitLogic.errorCode = "noMatchesFound";
                return;
            }
        }
        // This allows empty one
        this.updateUnit(ChangeMethod.CellEdit);
    }

    onDropdownChanged(show: boolean) {
        this.customEditor.showingDropdown = show;
        // Relay it
        this.dropdownChanged.emit(show);
    }

    private updateUnit(method: ChangeMethod) {
        const value = this.unitLogic.value;
        // Also called when template sets [selectedItem]
        if (value !== this._dataItem[this.fieldName]) {
            // should not have viewState passed in here, will emit the changes and handle in th eownber of this component
            //this.viewState.applyUserChange(this._dataItem, this.fieldName, value, method, this._customEditor.dataTypeId);
            const change = {dataItem: this._dataItem, fieldName: this.fieldName, value: value, method: method, rectypeId: this._customEditor.dataTypeId};
            this.editEnded.emit(change);
        }
    }
}

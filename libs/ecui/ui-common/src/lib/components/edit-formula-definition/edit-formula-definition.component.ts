import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormulaMetaData, Variable} from '@hcworkspace/ecui/shared/formulas/model';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from 'libs/ecui/shared/units/data-access/src/lib/services/unit-repository';
import { SuggestionSelection, UnitSearchProvider } from '../autoComplete/search-providers';
import { TextInputLogic } from '../textinput/logic/text-input-logic';

@Component({
    selector: 'twineworkspace-edit-formula-definition',
    templateUrl: './edit-formula-definition.component.html',
    styleUrls: ['./edit-formula-definition.component.scss']
})
export class EditFormulaDefinitionComponent implements OnInit, AfterViewInit {
    @ViewChild("definitionTextArea") definitionTextArea: ElementRef;

    id: string;
    elementID: string;
    unit: string;
    formulaDefinition: string;
    unitLogic: TextInputLogic = new TextInputLogic();
    formulaDefinitionLogic: TextInputLogic = new TextInputLogic();
    unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
    //formulaMetaData = new FormulaMetaData();
    hasErrorInitially = false;
    variables: Variable[] = [];
    errorMessage = "";
    units: UnitWithCode[] = [];
    //formula: Formula;
    definitionElement: HTMLInputElement;
    unitEscapeKeyReverts = true;

    @Input() isDisable: boolean;
    @Output() onSelect = new EventEmitter();
    @Output() onChanges = new EventEmitter<{ id: string }>();
    @Input('id') set setId(id: string) {
        /**
         * MEPTW-3018
         * Added an unique id for an element
         */
        this.elementID = id;
        const e: string[] = this.elementID?.split('@');
        if (e && e.length > 1) {
            this.id  = e[0];
        } else {
            this.id = id;
        }
    }

    @Input('formulaDefinition') set setDefinition(definition: string) {
        this.formulaDefinition = definition ? definition.trim() : "";
        this.formulaDefinitionLogic.value = this.formulaDefinition;
    }

    @Input('unit') set setUnit(unit: string) {
        this.unit = unit ? unit.trim() : "";
        this.unitLogic = new TextInputLogic();
        this.unitLogic.value = this.unit;
    }

    @Input('formulaMetaData') set setMetaData(metaData: string | FormulaMetaData) {
        const formulaMetaData = new FormulaMetaData(metaData);
        if (formulaMetaData.errors.length) {
            this.errorMessage = formulaMetaData.errors.join("\r\n");
        }
        else
            this.errorMessage = "";
    }

    //added the below input to reset the unit textinput
    //since the units input is not getting reassigned, if two records having same units and it is in error state
    // @Input('assemblyMemberItem') set assemblyMemberItemValues(assemblyMember: AssemblyMember){
    //     this.unit = assemblyMember.unit ? assemblyMember.unit.trim() : "";
    //     this.unitLogic = new TextInputLogic();
    //     this.unitLogic.value = this.unit;
    // }

    @Input('variables') set setVariables(variables: Variable[]) {
        if (variables)
            this.variables = variables.map(v => Variable.clone(v));
    }

    definitionRowCount = "5";
    @Input('definitionRowCount') set set_definitionRowCount(value: number) {
      if (value)
          this.definitionRowCount = value.toString();
    }
        
    @Input() warningMessage: string;

    constructor(
        //private readonly unitsFacade: UnitsFacade,
        private unitRepository: UnitRepository,
        //private translation: TranslocoService,
        //private formulaEngineManager: FormulaEngineManager,
    ) {
        this.formulaDefinitionLogic.value = "";
        this.unitLogic.showError = false;
    }

    ngOnInit() {
        this.unitRepository.getUnits().subscribe(units => { this.units = units; this.unitSearchProvider.setItems(units); });
    }

    ngAfterViewInit() {
        this.definitionElement = this.definitionTextArea.nativeElement;
    }

    onDefinitionFocusOut() {
        const newDefinition = this.formulaDefinitionLogic.hasValue ? this.formulaDefinitionLogic.value : "";
        if (!this.formulaDefinition) {
            this.formulaDefinition = "";
        }

        const changed = (newDefinition !== this.formulaDefinition);

        if (changed) {
            if (this.definitionElement) {
                const pos = this.getCaretPosition(this.definitionElement);

                if (pos.start === pos.end && pos.start === newDefinition.length)
                    this.extractAndReplaceVariable(this.formulaDefinitionLogic, this.variables, pos.start);
            }

            this.updateDefinition();
            //this.doFormulaValidate(true);
        }
    }

    onDefinitionKeydown(event: KeyboardEvent): boolean {
        if (this.isNonDigitCharacterKey(event)) {
            // we have to wait for ngModel to update formulaDefinitionLogic.value
            setTimeout(() => {
                const pos = this.getCaretPosition(this.definitionElement);
                const newPos = this.extractAndReplaceVariable(this.formulaDefinitionLogic, this.variables, pos.start);
                if (newPos >= 0) {
                    // we have to wait for ngModel to update formulaDefinitionLogic.value
                    setTimeout(() => {
                        this.setCaretPosition(this.definitionElement, newPos, newPos);
                    }, 50);
                }
            }, 50);
        }

        return true;
    }

    isNonDigitCharacterKey(event: KeyboardEvent): boolean {
        const isCharacterKey = event.key.length === 1 && !event.altKey && !event.ctrlKey;
        const isDigitKey = isCharacterKey && event.key >= "0" && event.key <= "9";
        return isCharacterKey && !isDigitKey;
    }

    extractAndReplaceVariable(formulaDefinitionLogic: TextInputLogic, variables: Variable[], caretPos: number): number {
        const text = formulaDefinitionLogic.value;
        let newCaretPos = -1;

        if (caretPos > 0 && caretPos <= text.length) {
            let dollarSignFound = false;
            let digitText = "";

            while (caretPos) {
                const charScan = text[caretPos-1];
                if (charScan >= "0" && charScan <= "9")
                    digitText = charScan + digitText;

                if (charScan === "$") {
                    dollarSignFound = true;
                    break;
                }
                --caretPos;
            }

            if (digitText.length > 0 && dollarSignFound) {
                // tslint:disable-next-line: radix
                let varNum = parseInt(digitText);
                if (varNum >= 1 && varNum <= variables.length) {
                    varNum--; // 0-based index
                    formulaDefinitionLogic.value = text.substr(0, caretPos - 1) + variables[varNum].name + text.substr(caretPos + digitText.length);
                    newCaretPos = caretPos + variables[varNum].name.length;
                    // // we have to wait for ngModel to update formulaDefinitionLogic.value
                    // setTimeout(() => {
                    //     this.setCaretPosition(inputElement, after, after);
                    // }, 50);
                }
            }
        }

        return newCaretPos;
    }


    getCaretPosition(ctrl: HTMLInputElement) {
        return { start: ctrl.selectionStart ?? 0, end: ctrl.selectionStart ?? 0 }
    }

    setCaretPosition(ctrl: HTMLInputElement, start: number, end: number) {
        ctrl.focus();
        ctrl.setSelectionRange(start, end);
    }

    onUnitSelected(selected: SuggestionSelection) {
        const value = this.unitSearchProvider.getSelectedValue(selected);
        if (value !== undefined) {
            this.unitLogic.value = value;
            this.unitChanged(this.unitLogic.value);
        }
    }

    onUnitEntered() {
        this.unitLogic.errorCode = "";
        if (this.unitLogic.hasValue) {
            const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
            if (!value) {
                this.unitLogic.errorCode = 'noMatchesFound';
            }
        }

        if (!this.unitLogic.errorCode) {
            this.unitChanged(this.unitLogic.value);
        }
    }

    unitChanged(value: string) {
        //let validate = false;
        value = value.trim();

        const diffUnit = value !== this.unit;

        if (diffUnit) {
            this.updateUnit();//AndFormula();
        }
    }

    updateDefinition() {
        // tslint:disable-next-line: no-use-before-declare
        const changes = new FormulaDefinitionChanges(this.id);
        const definition = this.formulaDefinitionLogic.hasValue ? this.formulaDefinitionLogic.value : "";

        changes.formulaDefinition = definition;
        this.onChanges.emit(changes);
    }

    updateUnit() {
        // tslint:disable-next-line: no-use-before-declare
        const changes = new FormulaDefinitionChanges(this.id);
        const unit = this.unitLogic.hasValue ? this.unitLogic.value : "";

        changes.unit = unit;
        this.onChanges.emit(changes);
    }

    onFocusUnit() {
      //this.onSelect.emit("unit");
    }

    onFocusDefinition() {
        this.unitSearchProvider.reloadSuggestions();
        this.onSelect.emit();
    }

    get toolTipFormulaUnitLogic() {
        return this.unitLogic.hasValue ? this.unitLogic.value : '';
    }
}

// set the id and then any fields that have changed - un-changed fields should be undefined
export class FormulaDefinitionChanges {
    id: string;
    formulaDefinition: string;
    //formulaMetaData: string;
    //formulaMetaData: FormulaMetaData;
    unit: string;

    constructor(id: string) {
        this.id = id;
    }
}

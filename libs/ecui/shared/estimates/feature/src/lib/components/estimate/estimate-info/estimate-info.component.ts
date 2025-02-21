import { Component, Input, Output, EventEmitter, ViewChild, OnInit, OnDestroy, AfterViewChecked } from "@angular/core";
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from "rxjs/operators";
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { EstimateValidator } from '../../create/create-estimate.component';
import { TextInputLogic, TextInputLogicMode } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { UnitSearchProvider, SuggestionSelection } from "libs/ecui/ui-common/src/lib/components/autoComplete/search-providers";
import { FieldPath, FocusHelper, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { TextInputComponent } from "libs/ecui/ui-common/src/lib/components/textinput/textinput.component";
import { Estimate, EstInfo } from "../../../data/Estimate";
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";

@Component({
  // tslint:disable-next-line: component-selector
    selector: "estimate-info",
    templateUrl: "./estimate-info.component.html",
    styleUrls: ["./estimate-info.component.css"],
  standalone: false
})
export class EstimateInfoComponent implements OnInit, OnDestroy, AfterViewChecked {
    @Input() estimate: Estimate;
    @Output() updated = new EventEmitter<{fieldName: string, oldValue: any}>();
    @ViewChild('estimateNameInput') estimateNameInput: TextInputComponent;

    consts = {
        name: { minLength: MEPEstimateDto.constraints.name.minLength, maxLength: MEPEstimateDto.constraints.name.maxLength },
        //projectSize: { maxLength: MEPEstimateDto.constraints.size.maxLength }
    };

    name: TextInputLogic = new TextInputLogic();
    sizeLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

    unitLogic: TextInputLogic;
    unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
    unitEscapeKeyReverts = true;
    ngUnSubscribe = new Subject<void>();
    estimates: MEPEstimateDto[] = [];
    private translationLanguageChanged: TranslationLanguageChanged;
    private focusHelper = new FocusHelper();

    constructor(
        private readonly translation: TranslocoService,
        private readonly unitRepository: UnitRepository,
        private readonly estimatesFacade: EstimatesFacade) {

        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
        //this.sizeLogic.validatorKey = () => this.validateProjectSizeKey();

        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.unitEscapeKeyReverts = true;
        this.unitLogic = new TextInputLogic();
        this.unitLogic.showError = false;
    }

    @Input() set sidePanelVisible(value: boolean) {
        if (value === true) {

            // Clear errors
            this.name.errorCode = '';
            this.sizeLogic.errorCode = '';
            this.sizeLogic.errorArgs = undefined;
            this.unitLogic.errorCode = '';

            this.setValues();
        }
    }

    private setValues() {
        if (this.estimate) {
            this.name.setInitialValue(this.estimate.name);
            this.sizeLogic.setInitialValue(this.estimate.info.projectSize);
            this.unitLogic.setInitialValue(this.estimate.info.projectUnit);
        }
    }

    ngOnInit() {
        this.setValues();

        this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimates => {
            if (estimates) {
                this.estimates = estimates;
            }
        });

        this.unitRepository.getUnits().subscribe(units => {
            this.unitSearchProvider.setItems(units);
            this.unitSearchProvider.reloadSuggestions();
        });

        this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
            if (error) {
                if (error.type === 'load') {
                    console.log("Error getting estimates", error.message)
                }
            }
        });

        this.estimatesFacade.loadAll();
    }

    languageChanged() {
      this.sizeLogic.localeChanged();
    }

    ngOnDestroy() {
        //this.estimatesFacade.clearEstimatesState();
        this.ngUnSubscribe.next();
        this.ngUnSubscribe.complete();
        this.translationLanguageChanged.destroy();
    }

    ngAfterViewChecked() {
        this.focusHelper.setFocusOnPendingId();
    }

    fieldNameToElementId(fieldName: string): string {
        let elementId = "";
        switch (fieldName)  {
            case "name"://FieldPath.nameof<EstInfo>("name"):
                elementId = "estimate-name";
                break;

            case FieldPath.nameof<EstInfo>("projectSize"):
                elementId = "project-size";
                break;

            case FieldPath.nameof<EstInfo>("projectUnit"):
                elementId = "value";
                break;
        }

        return elementId;
    }

    setFocusToFieldByFieldName(fieldName: string) {
      const elementId = this.fieldNameToElementId(fieldName)
      if (elementId)
          this.focusHelper.requestFocusAndSelectOnId(elementId);
    }

    get toolTipEstimateName() {
        return this.name.hasValue ? this.name.value : "";
    }

    get toolTipProjectSize() {
        return this.sizeLogic.hasValue ? this.sizeLogic.value : "";
    }

    translate(key: string): string {
        return this.translation.translate('costLibrarySetting.' + key);
    }

    changeName() {
        if (this.name.hasChanges) {
            const data = {fieldName: 'name', oldValue: this.estimate.name};
            this.estimate.name = this.name.value;
            this.updated.emit(data);
        }
    }

    changeSize() {
        if (this.sizeLogic.hasChanges) {
            const data = {fieldName: 'info.projectSize', oldValue: this.estimate.info.projectSize};
            this.estimate.info.projectSize = this.sizeLogic.floatingPointValue;
            this.updated.emit(data);
        }
    }

    private unitChanged(value: string) {
      if (value === undefined)
        value = "";

      const changed = (this.estimate?.info?.projectUnit ?? "") !== value;
      if (changed) {
        const data = {fieldName: 'info.projectUnit', oldValue: undefined};
        if (this.estimate?.info) {
            data.oldValue = this.estimate.info.projectUnit;
            this.estimate.info.projectUnit = this.unitLogic.value = value;
        }
        this.updated.emit(data);
      }
    }

    onUnitSelected(selected: SuggestionSelection) {
      const value = this.unitSearchProvider.getSelectedValue(selected);
      this.unitChanged(value);
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Enter) {
           const element = document.getElementById('project-size');
           if (element) {
              element.focus();
           }
        }
    }

    onUnitEntered() {
      this.unitLogic.errorCode = ""
      if (this.unitLogic.hasValue) {
        const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
        if (!value) {
          this.unitLogic.errorCode = "noMatchesFound"
        }
      }

      if (!this.unitLogic.errorCode) {
        this.unitChanged(this.unitLogic.value);
      }
    }

    validateNameKey(): boolean {
        return EstimateValidator.validateNameKey(this.name, this.consts.name.maxLength);
    }

    validateNameBlur(): boolean {
        return EstimateValidator.validateNameBlur(this.name, this.estimates.filter(es => es.id !== this.estimate.id));
    }

    //validateProjectSizeKey(): boolean {
    //   return EstimateValidator.validateProjectSizeKey(this.sizeLogic, this.consts.projectSize.maxLength);
    //}

    //To edit estimate name
    beginEdit() {
        setTimeout(() => {
          if (this.estimateNameInput !== null && this.estimateNameInput.input && this.estimateNameInput.input.nativeElement) {
            const len = this.estimateNameInput.input.nativeElement.value.length;
            this.estimateNameInput.input.nativeElement.setSelectionRange(len, len);
            this.estimateNameInput.input.nativeElement.focus();
          }
        }, 500); // Fix MEPTW-3357: Give it enough time
    }
}

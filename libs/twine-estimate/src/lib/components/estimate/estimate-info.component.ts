import { Component, Input, Output, EventEmitter } from "@angular/core";
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from "rxjs/operators";

import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/twine-libraries';
import { UnitSearchProvider, SuggestionSelection } from '@hcworkspace/twine-libraries';
import { UnitsFacade, EstimatesFacade, MEPEstimateDto } from '@hcworkspace/twine-persist';
import { Estimate } from "./spreadsheet/data/Estimate";
import { DateTimeFormats } from "../../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats";
import { EstimateValidator } from '../create/create-estimate.component';

@Component({
    selector: "estimate-info",
    templateUrl: "./estimate-info.component.html",
    styleUrls: ["./estimate-info.component.css"]
})
export class EstimateInfoComponent {
    @Input() estimate: Estimate;
    @Output() updated = new EventEmitter<string>();

    consts = {
        name: { minLength: MEPEstimateDto.constraints.name.minLength, maxLength: MEPEstimateDto.constraints.name.maxLength },
        projectSize: { maxLength: MEPEstimateDto.constraints.size.maxLength }
    };

    name: TextInputLogic = new TextInputLogic();
    size: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

    unitLogic: TextInputLogic;
    unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
    unitEscapeKeyReverts: boolean = true;
    ngUnSubscribe = new Subject();
    estimates: MEPEstimateDto[] = [];

    constructor(
        public readonly dateTimeFormats: DateTimeFormats, 
        private readonly translation: TranslocoService,
        private readonly unitsFacade: UnitsFacade,
        private readonly estimatesFacade: EstimatesFacade) {

        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
        this.size.validatorKey = () => this.validateProjectSizeKey();

        this.unitEscapeKeyReverts = true;
        this.unitLogic = new TextInputLogic();
        this.unitLogic.showError = false;
    }

    @Input() set sidePanelVisible(value: boolean) {
        if (value == true) {
            setTimeout(() => {
                const elem = document.getElementById("estimate-name");
                if (elem) {
                    elem.focus();
                }
              }, 250);

            // Clear errors
            this.name.errorCode = '';
            this.size.errorCode = '';
            this.size.errorArgs = undefined;
            this.unitLogic.errorCode = '';

            this.setValues();
        }
    }

    private setValues() {
        if (this.estimate) {
            this.name.setInitialValue(this.estimate.name);
            this.size.setInitialValue(this.estimate.info.projectSize);
            this.unitLogic.setInitialValue(this.estimate.info.projectUnit);
        }
    }

    ngOnInit() {
        this.setValues();
    
        this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimates => {
            if (estimates) {
                this.estimates = estimates;
            }
        })
    
        this.unitsFacade.allUnitOfMeasureAndMetadata$.subscribe(units => {
            if (units) {
                this.unitSearchProvider.setItems(units.uom);
                this.unitSearchProvider.reloadSuggestions();
            }
        })
    
        this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
            if (error) {
                if (error.type === 'load') {
                    console.log("Error getting estimates", error.message)
                }
            }
        });
    
        this.estimatesFacade.loadAll();
        this.unitsFacade.loadAllUnitOfMeasureAndMetadata();
    }
    
    ngOnDestroy() {
        this.estimatesFacade.clearEstimatesState();
        this.unitsFacade.clearUnits();
        this.ngUnSubscribe.next();
        this.ngUnSubscribe.complete();
    }

    get toolTipEstimateName() {
        return this.name.hasValue ? this.name.value : "";
    }

    get toolTipProjectSize() {
        return this.size.hasValue ? this.size.value : "";
    }

    myTl(key: string): string {
        return this.translation.translate('costLibrarySetting.' + key);
    }

    changeName() {
        if (this.name.hasChanges) {
            this.estimate.name = this.name.value;
            this.updated.emit('name');
        }
    }

    changeSize() {
        if (this.size.hasChanges) {
            this.estimate.info.projectSize = this.size.floatingPointValue;
            this.updated.emit('size');
        }
    }

    private changeUnit() {
        if (this.estimate.info.projectUnit != this.unitLogic.value) {
            this.estimate.info.projectUnit = this.unitLogic.value;
            this.updated.emit('unit');
        }
    }

    onSuggestionSelected(selected: SuggestionSelection) {
        const value = this.unitSearchProvider.getSelectedValue(selected);
        if (this.unitLogic.value != value) {
            this.unitLogic.value = value;
            this.changeUnit();
        }
    }

    onSuggestionEntered(acId: string) {
        if (this.unitLogic.hasValue) {
            const value = this.unitSearchProvider.getEnteredValue(this.unitLogic.value);
            if (!value) {
                this.unitLogic.errorCode = "noMatchesFound"
            } else  {
                this.changeUnit();
            }
        }
    }

    validateNameKey(): boolean {
        return EstimateValidator.validateNameKey(this.name, this.consts.name.maxLength);
    }

    validateNameBlur(): boolean {
        return EstimateValidator.validateNameBlur(this.name, this.estimates.filter(es => es.id !== this.estimate.id));
    }

    validateProjectSizeKey(): boolean {
        return EstimateValidator.validateProjectSizeKey(this.size, this.consts.projectSize.maxLength);
    }
}
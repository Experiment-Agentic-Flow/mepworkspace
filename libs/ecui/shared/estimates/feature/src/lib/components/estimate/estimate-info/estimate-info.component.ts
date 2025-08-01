import { Component, Input, Output, EventEmitter, ViewChild, OnDestroy, AfterViewChecked, OnChanges, SimpleChanges } from "@angular/core";
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from "rxjs/operators";
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { EstimateValidator } from '../../create/create-estimate.component';
import { KeyboardEventKey, TextInputLogic } from "@hcworkspace/ecui/ui-common";
import { FocusHelper, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { TextInputComponent } from "@hcworkspace/ecui/ui-common";
import { Estimate } from "../../../data/Estimate";
import { EstimateInfoData } from "./estimate-info-data";

@Component({
    selector: "estimate-info",
    templateUrl: "./estimate-info.component.html",
    styleUrls: ["./estimate-info.component.css"],
  standalone: false
})
export class EstimateInfoComponent implements OnChanges, OnDestroy, AfterViewChecked {
    @Input() estimate: Estimate;
    @Output() estimateUpdated = new EventEmitter<{fieldName: string, oldValue: any}>();
    @Output() estimateInfoUpdated = new EventEmitter<{fieldName: string, oldValue: any}>();
    @ViewChild('estimateNameInput') estimateNameInput: TextInputComponent;

    consts = {
        estimateName: { minLength: MEPEstimateDto.constraints.name.minLength, maxLength: MEPEstimateDto.constraints.name.maxLength },
    };

    nameLogic: TextInputLogic = new TextInputLogic();
    ngUnSubscribe = new Subject<void>();
    estimates: MEPEstimateDto[] = [];
    private translationLanguageChanged: TranslationLanguageChanged;
    private focusHelper = new FocusHelper();
    
    units: UnitWithCode[] = [];

    estimateInfoData: EstimateInfoData;

    jobEstimateTabLabel = "";
    clientTabLabel = "";
    customTabLabel = "";

    constructor(
        private readonly translation: TranslocoService,
        private readonly unitRepository: UnitRepository,
        private readonly estimatesFacade: EstimatesFacade) {

        this.nameLogic.validatorKey = () => this.validateNameKey();
        this.nameLogic.validatorBlur = () => this.validateNameBlur();

        this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
        this.initialize();
    }

    @Input() set sidePanelVisible(value: boolean) {
        if (value === true) {

            // Clear errors
            this.nameLogic.errorCode = '';
            this.setValues();
        }
    }

    private setValues() {
        if (this.estimate) {
            this.nameLogic.setInitialValue(this.estimate.name);
        }
    }

    initializeFromEstimate(estimate: Estimate) {
        this.estimate = estimate;
        this.estimateInfoData = new EstimateInfoData(this.translation, this.estimate.estimateInfo, this.estimateInfoUpdated);

        this.setValues();

        this.estimateInfoData.buildTabs();
        this.unitRepository.getUnits().subscribe(units => {
            this.units = units;
            this.estimateInfoData.setupUnits(units);
        });

    }

    initialize() {
        this.estimatesFacade.allEstimates$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(estimates => {
            if (estimates) {
                this.estimates = estimates;
            }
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

    ngOnChanges(changes: SimpleChanges) {
        if (changes?.estimate) {
            this.initializeFromEstimate(changes.estimate.currentValue as Estimate)
        }
    }

    languageChanged() {
        this.jobEstimateTabLabel = this.translation.translate("estimateInfo.tabName.jobEstimate");
        this.clientTabLabel = this.translation.translate("estimateInfo.tabName.client");
        this.customTabLabel = this.translation.translate("estimateInfo.tabName.custom");
        if (this.estimateInfoData) {
            this.estimateInfoData.languageChanged();            
            this.estimateInfoData.buildTabs();
            this.estimateInfoData.setupUnits(this.units);  
        }
    }

    ngOnDestroy() {
        this.ngUnSubscribe.next();
        this.ngUnSubscribe.complete();
        this.translationLanguageChanged.destroy();
    }

    ngAfterViewChecked() {
        this.focusHelper.setFocusOnPendingId();
    }

    fieldNameToElementId(fieldName: string): string {
        return "estinfo-id:" + fieldName;
    }

    setFocusToFieldByFieldName(fieldName: string) {
      const elementId = this.fieldNameToElementId(fieldName)
      if (elementId)
          this.focusHelper.requestFocusAndSelectOnId(elementId);
    }

    get toolTipEstimateName() {
        return this.nameLogic.hasValue ? this.nameLogic.value : "";
    }

    changeName() {
        if (this.nameLogic.hasChanges) {
            const data = {fieldName: 'name', oldValue: this.estimate.name};
            this.estimate.name = this.nameLogic.value;
            this.estimateUpdated.emit(data);
        }
    }

    onKeyUpName(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Escape) {
            this.nameLogic.revertToOriginal();
        }
    }

    validateNameKey(): boolean {
        return EstimateValidator.validateNameKey(this.nameLogic, this.consts.estimateName.maxLength);
    }

    validateNameBlur(): boolean {
        return EstimateValidator.validateNameBlur(this.nameLogic, this.estimates.filter(es => es.id !== this.estimate.id));
    }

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

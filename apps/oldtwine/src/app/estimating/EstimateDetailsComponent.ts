import { Component, OnInit, Input, SimpleChanges, HostListener, ViewChild } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { EstimateCreationLogic, IdNamePair } from "./EstimateCreationLogic"
import { EstimateDto } from "./dto/Estimate"
import { ActivatedRoute } from "@angular/router"
import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { EstimatesComponent } from "./EstimatesComponent"
import { Pipe, PipeTransform } from '@angular/core'
import { NameSearchType, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
import { LeadEstimatorDto } from "./dto/LeadEstimator"
import { LeadEstimatorServiceClient } from "./serviceClients/LeadEstimatorServiceClient"
import { ProjectDto } from "./dto/Project"
import { LocalizationManager } from "common/localization/LocalizationManager"

import { SmartCategoryQuestionServiceClient, SmartCategoryAnswerServiceClient, systemQuestionNames } from "estimating/serviceClients/SmartCategoryServiceClients"
import { SmartCategoryQuestionDto } from "estimating/dto/SmartCategoryQuestion"
import { SmartCategoryAnswerDto } from "app/estimating/dto/SmartCategoryAnswer";
import { WizardHelper } from "app/estimating/ProjectCreationLogic";
import { error } from "util";
import { TextInputLogic } from "common/components/TextInputLogic";
import { BehaviorSubject } from "rxjs";
import { Estimate } from "app/estimating/spreadsheet/data/Estimate";
import { WjInputDate, WjInputDateTime } from "wijmo/wijmo.angular2.input";
import { ErrorMessagesComponent } from "common/components/ErrorMessagesComponent";
import { DateTimeFormats } from "common/localization/DateTimeFormats"

@Component({
    selector: "estimate-details",
    templateUrl: "./EstimateDetailsComponent.html",
    styleUrls: [
        "./EstimateCreationComponent.css",
        "./ProjectCreationComponent.css", //Using Project Creation Wizard Styles
        "../../common/components/TextInputComponent.css",
        "./EstimatesComponent.css",
        "./EstimateDetailsComponent.css"
    ],
    host: {
        "(document:click)": "onDocClick($event)"
    }
})
export class EstimateDetailsComponent extends EstimateCreationLogic implements OnInit {
    private _estimateDetails: EstimateDto;
    private questions: SmartCategoryQuestionDto[];
    private _answers: SmartCategoryAnswerDto[];
    @ViewChild(ErrorMessagesComponent) errorMessagesComponent: ErrorMessagesComponent;
    @Input() postUpdatedEstimate: BehaviorSubject<EstimateDto>;
    message: string;
    error: string;
    estimateCopy: EstimateDto;

    get estimateDetails(): EstimateDto {
        return this._estimateDetails;
    }
    @Input()
    set estimateDetails(data: EstimateDto) {
        this._estimateDetails = data;
    }

    constructor(
        private readonly route: ActivatedRoute,
        private readonly client: EstimateServiceClient,
        private readonly estimatorClient: LeadEstimatorServiceClient,
        private readonly questionClient: SmartCategoryQuestionServiceClient,
        private readonly answerClient: SmartCategoryAnswerServiceClient,
        public readonly dateTimeFormats: DateTimeFormats) {
        super();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['estimateDetails'] != null) {
            // changing the messages

            this.message = "";
            if (this.estimateDetails) {
                var stringEstimate = JSON.stringify(this.estimateDetails, null, 4);
                this.initialize();
            }
        }
    }
    
    initialize(): void {
        this.estimateCopy = new EstimateDto();
        if (this.estimateDetails.id) {
            // Copying the object to remove references
            this.estimateCopy = Object.assign({}, this.estimateDetails);
            if (this.estimateCopy && this.estimateCopy.id) {                
                let today = new Date();
                if (this.estimateCopy.dateDue) {
                    this.estimateCopy.dateDue = new Date(this.estimateCopy.dateDue.toString().indexOf('Z') == -1 ? this.estimateCopy.dateDue.toString() + 'Z' : this.estimateCopy.dateDue.toString());
                }
                this.isApplyButtonEnabled = false;
                // Rate tables
                // TODO: generalize this
                this.rateTable1Entries = new Array<IdNamePair>();
                this.rateTable2Entries = new Array<IdNamePair>();
       /*
                let rateTable1Div = document.getElementById("rateTable1Label");
                let rateTable1Label = "";
                if (rateTable1Div && rateTable1Div.innerHTML)
                    rateTable1Label = rateTable1Div.innerHTML;

                let rateTable2Div = document.getElementById("rateTable2Label");
                let rateTable2Label = "";
                if (rateTable2Div && rateTable2Div.innerHTML)
                    rateTable2Label = rateTable2Div.innerHTML;
        */

                // TODO: This stuff needs reworking when we finally have some real rate tablles out there


                this.rateTable1Entries.push({ id: -1, name: "" });//rateTable1Label });
                this.rateTable1Entries.push({ id: 1, name: "2017 RS Means Facil Bare Rates" });


                this.rateTable2Entries.push({ id: -1, name: "" });//rateTable2Label });
                this.rateTable2Entries.push({ id: 1, name: "2017 RS Means Equipment Rates" });


                this.rateTable1Id = this.getDropDownValueId(this.estimateCopy.laborRateTable, this.rateTable1Entries);
                this.rateTable2Id = this.getDropDownValueId(this.estimateCopy.equipmentRateTable, this.rateTable2Entries);

                this.unit.value = this.estimateCopy.unit ? this.estimateCopy.unit : "";

                let regexp = new RegExp('[-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)');
                if (this.estimateCopy.size) {
                    // code to fix numbers that might have been input wrong
                    let Datatest = regexp.test(this.estimateCopy.size.toString());
                    if (Datatest) {
                        let sizeData = this.estimateCopy.size.toPrecision(25);
                        let numbersArray = sizeData.split(".", 2);
                        if (numbersArray.length > 0) {

                            this.size.value = numbersArray[0];
                        }

                    }
                    else {
                        this.size.value = this.estimateCopy.size ? this.estimateCopy.size.toString() : "";
                    }
                }
                else {
                    this.size.value = "";
                }
                if (this.questions) {
                    this.questions.clear();

                }

                this.answerClient.getForEntity(this.estimateCopy.id, EstimateDto.typeId).subscribe((data: SmartCategoryAnswerDto[]) => {
                    this._answers = data;
                    if (this._answers) {
                        this.questionClient.getByType(EstimateDto.typeId).subscribe(
                            (data: SmartCategoryQuestionDto[]) => {
                                this.questions = data;

                                // EstimateType
                                // TODO: Filter out deleted in future
                                let question = data.mustFind(q => q.name == systemQuestionNames.estimateType);
                                this.types = new Array<IdNamePair>();
                                /* We are assuming that customers will add an empty entry if they want to
                                this.types.push({ id: 0, name: " " });
                                */
                                Object.throwIfUndefined(question.lookups).forEach(lookup =>
                                    this.types.push({ id: Object.throwIfUndefined(lookup.id), name: Object.throwIfUndefined(lookup.name) }));

                                var typeIdAnswer = this._answers.find(i => i.smartCategoryQuestionId == question.id);
                                this.typeId = Object.throwIfUndefined(typeIdAnswer ? typeIdAnswer.multipleChoiceValue : -1);

                                // BaseCurrency
                                question = data.mustFind(q => q.name == systemQuestionNames.baseCurrency);
                                this.currencies = new Array<IdNamePair>();
                                /* We are assuming that customers will add an empty entry if they want to
                                this.currencies.push({ id: 0, name: " " });
                                */
                                Object.throwIfUndefined(question.lookups).forEach(lookup =>
                                    this.currencies.push({ id: Object.throwIfUndefined(lookup.id), name: Object.throwIfUndefined(lookup.name) }));
                                var currencyAnswer = this._answers.find(i => i.smartCategoryQuestionId == question.id);


                                this.currencyId = Object.throwIfUndefined(currencyAnswer ? currencyAnswer.multipleChoiceValue : -1);

                                // estimator id
                                this.estimator = new LeadEstimatorDto();
                                question = this.questions.mustFind(q => q.name == systemQuestionNames.leadEstimator);

                                var estimatorIdAnswer = this._answers.find(i => i.smartCategoryQuestionId == question.id);
                                if (estimatorIdAnswer) {
                                    this.estimatorClient.getById(Object.throwIfUndefined(estimatorIdAnswer.multipleChoiceValue)).subscribe((data: LeadEstimatorDto) => {
                                        this.estimator = data;
                                        this.estimatorLogic.value = Object.throwIfUndefined(this.estimator.name);
                                    }, error => this.estimatorClient.logError("Error getting lead estimator", error));
                                }
                                else {
                                    this.estimatorLogic.value = "";                                    
                                }

                                // duration
                                question = this.questions.mustFind(q => q.name == systemQuestionNames.projectDuration);

                                let projectDurationAnswer = this._answers.find(i => i.smartCategoryQuestionId == question.id);
                                let duration = Object.throwIfUndefined(projectDurationAnswer ? projectDurationAnswer.numberValue : 365);
                                this.durationLogic.value = duration.toString();                                    

                                // For future custom SC
                                //this.qnas = new Array<QnA>();
                                //data.forEach((q: SmartCategoryQuestionDto) => this.qnas.push(new QnA(q)));
                            },
                            error => this.questionClient.logError("Error getting questions", error));
                    }
                },
                    error => this.answerClient.logError("Error getting answers", error));

            }
        }
    }

    getDropDownValueId(selectedItem: string | undefined, collectionItems: IdNamePair[]): number {
        if ( ! selectedItem && selectedItem != "") // test for null and undefined
            return -1;

        let selectedItemPair = IdNamePair.getByName((collectionItems || new Array<IdNamePair>()), selectedItem);
        if (selectedItemPair) {
            return selectedItemPair.id;
        }
        return -1;
    }

    ngOnInit(): void {
        // Load lead estimators
        this.estimatorClient.get().subscribe(
            data => {
                this.estimatorSearchProvider.setItems(data);
            },
            error => this.estimatorClient.logError("Error getting lead estimators", error));
    }

    private projectId: number;
    private project: ProjectDto;

    onChangeLaborRate(selected: IdNamePair) {
        this.rateTable1Id = selected.id;
    }

    onChangeEquipmentRate(selected: IdNamePair) {
        this.rateTable2Id = selected.id;
    }

    onChangeEstimateType(selected: IdNamePair) {
        this.typeId = selected.id;
    }

    onChangeCurrency(selected: IdNamePair) {
        this.currencyId = selected.id;
    }

    onEstimator(selected: SuggestionSelection) {
        this.estimator = (selected.suggestion as NameSearchType<LeadEstimatorDto>).getValue();
        this.estimatorLogic.value = Object.throwIfUndefined(this.estimator.name);
    }

    onSuggestionEntered(id: string) {
        // id must match those in template
        switch (id) {
            case this.consts.autoCompleteIds.estimator:
                if (this.estimatorLogic.hasValue)
                    this.addUpdateEstimator(this.estimatorLogic.value);
                break;
        }
    }

    private addUpdateEstimator(name: string) {
        let create = WizardHelper.None;
        // Is it the blank one?
        if ((this.estimator == undefined || this.estimator == null)) {
            // Yes, keep it on the list and create new one
            create = WizardHelper.Create;
        } else {
            const nameof = <T>(name: keyof T) => name;
            create = WizardHelper.prepareAddUpdate(this, name, nameof<EstimateCreationLogic>("estimator"), this.estimatorSearchProvider);
        }

        // TODO: Feedback
        if (create === WizardHelper.Create) {
            // Add new estimator
            this.estimator = new LeadEstimatorDto();
            this.estimator.name = name;

            this.estimatorClient.add(this.estimator).subscribe(
                data => {
                    this.estimator = data as LeadEstimatorDto;
                    this.estimatorSearchProvider.addItem(this.estimator);
                    this.estimatorSearchProvider.reloadSuggestions();                   
                },
                error => this.estimatorClient.logError(`Error adding lead estimator: ${name}`, error));
        } else if (create === WizardHelper.Update) {
            // Update name of existing architect
            this.estimatorClient.update(Object.throwIfUndefined(this.estimator.id), this.estimator).subscribe(
                () => this.estimatorSearchProvider.reloadSuggestions(),
                error => this.estimatorClient.logError(`Error updating name for lead estimator: ${this.estimator.id}`, error));
        }
    }

    updateEstimate() {
        let size = 0;
        if (this.size.value) {
            // TODO: maybe someday we will allow non-integers
            size = parseInt(this.size.value, 10);
        }

        let duration = 0;
        if (this.durationLogic.value) {
            duration = this.durationLogic.integerValue;
        }


        this.estimateCopy.size = size;
        this.estimateCopy.unit = this.unit.value;
        const answers = new Array<object>();
       

        // Step 1 stuff
        // TODO figure this out, based on the notion that there is no fixed labor type or equip type and there could be more than 2 types with rate tables
       
        if (this.rateTable1Id > 0) {
            let laborrateTableValue = IdNamePair.getById(this.rateTable1Entries, this.rateTable1Id);
            this.estimateCopy.laborRateTable = laborrateTableValue.name;
        }
        else {
            this.estimateCopy.laborRateTable = "";
        }

        if (this.rateTable2Id > 0) {
            let laborrateTableValue = IdNamePair.getById(this.rateTable2Entries, this.rateTable2Id);
            this.estimateCopy.equipmentRateTable = laborrateTableValue.name;
        }
        else {
            this.estimateCopy.equipmentRateTable = "";
        }
        

        let typeQuestion = this.questions.mustFind(q => q.name == systemQuestionNames.estimateType);
        // MC expects array, even for single-select
        answers.push({ questionId: typeQuestion.id, fieldType: typeQuestion.fieldType, value: [Object.throwIfUndefined(this.typeId)] });

        if (this.estimator.id || this.estimator.id != null) {
            let LeadEstsimatorQuestion = this.questions.mustFind(q => q.name == systemQuestionNames.leadEstimator);
            answers.push({ questionId: LeadEstsimatorQuestion.id, fieldType: LeadEstsimatorQuestion.fieldType, value: [this.estimator.id] });
        }
        let durationQuestion = this.questions.mustFind(q => q.name == systemQuestionNames.projectDuration);
        answers.push({ questionId: durationQuestion.id, fieldType: durationQuestion.fieldType, value: duration });

        const currencyQuestion = this.questions.mustFind(q => q.name == systemQuestionNames.baseCurrency);
        answers.push({ questionId: currencyQuestion.id, fieldType: currencyQuestion.fieldType, value: [this.currencyId] });

        //this.qnas.forEach(qna => {
        //    const question = qna.question;
        //    answers.push({ questionId: question.id, fieldType: question.fieldType, value: qna.value });
        //});
        const args = [Object.throwIfUndefined(this.estimateCopy.name)];
        this.message = LocalizationManager.getElementText("EstimateDetailsComponent_UpdatingEstimate", args);

        this.client.UpdateEstimateWithAnswers(this.estimateCopy, answers).subscribe(data => {
            this.isApplyButtonEnabled = false;
            this.updationCompleted(data);
        },
            error => {
                this.updationError(error);
            });
    }

    updationCompleted(estimate: any) {
        const args = [Object.throwIfUndefined(this.estimateCopy.name)];
        this.message = LocalizationManager.getElementText("EstimateDetailsComponent_UpdatedEstimate", args);
        this.estimateDetails = estimate;
        // it will call the parent behaviour subject to update the changes in collection
        if (this.postUpdatedEstimate) {
            this.postUpdatedEstimate.next(estimate);
        }
    }

    initDateTime(control: WjInputDateTime) {
        control.gotFocus.addHandler(() => {
            this.isApplyButtonEnabled = true;
        });
    }

    updationError(error) {
        // TODO
        console.log(error);
        alert(error);
    }

    onTabKeyApply(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.updateEstimate();
        }
    }


    isApplyButtonEnabled: boolean= false;

    onFocusEvent(event) {
        this.isApplyButtonEnabled = true;
    }

    // While user mouse clicking the outside activity panel then reset the selected estimate details value to panel.
    protected divActivity: HTMLElement;

    protected getDiv(str: string): HTMLElement {
        const div = Object.throwIfUndefined(document.getElementById(str));
        if (div == null)
            throw "Missing div with id " + str;
        return div;
    }

    @HostListener("document:click", ["$event"])
    private onDocClick(event: MouseEvent) {
        this.divActivity = this.getDiv('divActivity');
        if (this.divActivity) {
        const r1 = this.divActivity.getBoundingClientRect();
        const outside = event.clientX > r1.right ||
            event.clientX < r1.left ||
            event.clientY > r1.bottom ||
            event.clientY < r1.top;

            if (outside) {
                this.initialize();
            }
        }
    }
}

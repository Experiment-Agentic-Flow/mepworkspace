import { Component, OnInit, ViewChild } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { Location } from "@angular/common";
import { EstimateCreationLogic, IdNamePair } from "./EstimateCreationLogic"
import { EstimateDto } from "./dto/Estimate"
import { Router, ActivatedRoute } from "@angular/router"
import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { ProjectDto } from "./dto/Project"
import { LeadEstimatorDto } from "./dto/LeadEstimator"
import { LeadEstimatorServiceClient } from "./serviceClients/LeadEstimatorServiceClient"
import { NameSearchType, SuggestionSelection } from "../../../../../libs/twine-libraries/src/lib/common/autoComplete/SearchProviders"
import { WizardHelper } from "./ProjectCreationLogic"

import { SmartCategoryQuestionServiceClient, systemQuestionNames } from "./serviceClients/SmartCategoryServiceClients"
import { SmartCategoryQuestionDto } from "./dto/SmartCategoryQuestion"
import { SmartCategoryFieldType } from "./dto/SmartCategoryFieldType"
import { SmartCategoryLookupDto } from "./dto/SmartCategoryLookup";

import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"
import { ErrorMessagesComponent } from "../../common/components/ErrorMessagesComponent";
import { DateTimeFormats } from "../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { LocaleFormats } from "./spreadsheet/data/Region"

@Component({
    selector: "estimate-creation",
    templateUrl: "./EstimateCreationComponent.html",
    styleUrls: [
        "./EstimateCreationComponent.css",
        "./ProjectCreationComponent.css", //Using Project Creation Wizard Styles
        "../../common/components/TextInputComponent.css"
    ],
    host: {
        "(document:keyup)": "onKeyUp($event)"
    }
})
export class EstimateCreationComponent extends EstimateCreationLogic implements OnInit {
    @ViewChild(ErrorMessagesComponent, { static: false }) errorMessagesComponent: ErrorMessagesComponent;

    public showMessageMode: string;
    public dashboardEstimate: string;
    public creating: boolean;
    public message: string;
    public error: string;

    constructor(
        private readonly location: Location,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly client: EstimateServiceClient,
        private readonly projectClient: ProjectServiceClient,
        private readonly estimatorClient: LeadEstimatorServiceClient,
        private readonly questionClient: SmartCategoryQuestionServiceClient,
        public readonly dateTimeFormats: DateTimeFormats,
        public readonly nomenclatureManager: NomenclatureManager) {

        super();

        // this is declared in the base class
        this.nomenclatureManager = nomenclatureManager;

        this.showMessageMode = "";
        this.dashboardEstimate = "/estimates/create/dashboard";
        this.creating = false;
        this.message = "";
        this.error = "";
    }

    ngOnInit(): void {
        this.route.paramMap
            .subscribe(params => {
                if (params.has("projectId")) {
                    this.projectId = parseInt(Object.throwIfUndefined(params.get("projectId")));
                    this.projectClient.getById(this.projectId).subscribe(
                        data => {
                            this.project = data;
                            if (data.unit)
                                this.unit.value = data.unit;
                        },
                        error => this.projectClient.logError(`Error loading project: ${this.projectId}`, error)
                    );
                }
            });

        this.client.get().subscribe(
            data => this.estimates = data,
            error => this.client.logError("Error getting estimates", error));

        // Rate tables
        this.rateTable1Entries = new Array<IdNamePair>();
        this.rateTable2Entries = new Array<IdNamePair>();

        this.initialize();
    }

    private initialize() {
        this.questionClient.getByType(EstimateDto.typeId).subscribe(
            (data: SmartCategoryQuestionDto[]) => {
                this.questions = data;

                // EstimateType
                // TODO: Filter out deleted in future
                let question = data.mustFind(q => q.name == systemQuestionNames.estimateType);
                this.types = new Array<IdNamePair>();

                /* Decided to not do this
                this.types.push({ id: 0, name: "" });//estimateTypeLabel });
                */
                if (question.lookups)
                    question.lookups.forEach(lookup =>
                        this.types.push({ id: Object.throwIfUndefined(lookup.id), name: Object.throwIfUndefined(lookup.name) }));

                // TODO: get default value from settings
                let defaultEstimateType = "";
                this.typeId = this.getDropDownValueId(defaultEstimateType, this.types);
                // if the default is not in the list, pick the first list entry
                if (this.typeId < 0 && this.types.length > 0) {
                    this.typeId = this.types[0].id;
                }

                // BaseCurrency
                question = data.mustFind(q => q.name == systemQuestionNames.baseCurrency);
                this.currencies = new Array<IdNamePair>();
                //let currencyLabel = this.getInnerHtmlById("labelCurrency");
                //currencyLabel = "";
                /* Decided to not do this
                this.currencies.push({ id: 0, name: "" });//currencyLabel });
                */
                if (question.lookups) {
                    question.lookups.forEach(lookup =>
                        this.currencies.push({ id: Object.throwIfUndefined(lookup.id), name: Object.throwIfUndefined(lookup.name) }));

                    // TODO: get preferred currency from settings
                    let defaultCurrencyCode = "USD"

                    this.currencyId = this.getDropDownValueId(defaultCurrencyCode, this.currencies);
                    // if the default is not in the list, pick the first list entry
                    if (this.currencyId < 0 && this.currencies.length > 0) {
                        this.currencyId = this.currencies[0].id;
                    }
                }

                // For future custom SC
                //this.qnas = new Array<QnA>();
                //data.forEach((q: SmartCategoryQuestionDto) => this.qnas.push(new QnA(q)));
            },
            error => this.questionClient.logError("Error getting questions", error));

        // Load lead estimators
        this.estimatorClient.get().subscribe(
            data => {
                /* Decided to not do this
                if (data.length > 0) {
                    // Add blank item for easy unselection
                    data.unshift({ id: 0, name: "" });
                }
                */
                this.estimatorSearchProvider.setItems(data);
            },
            error => this.estimatorClient.logError("Error getting lead estimators", error));
        /*
        let rateTable1Div = document.getElementById("rateTable1ComboLabel");
        let rateTable1Label = "";
        if (rateTable1Div && rateTable1Div.innerHTML)
            rateTable1Label = rateTable1Div.innerHTML;

        let rateTable2Div = document.getElementById("rateTable2ComboLabel");
        let rateTable2Label = "";
        if (rateTable2Div && rateTable2Div.innerHTML)
            rateTable2Label = rateTable2Div.innerHTML;
        */

        // TODO: get default value from settings
        let defaultRateTable1 = "";

        // TODO: get this data from somewhere
        this.rateTable1Entries.push({ id: -1, name: "" });//rateTable1Label });
        this.rateTable1Entries.push({ id: 1, name: "2017 RS Means Facil Bare Rates" });

        this.rateTable1Id = this.getDropDownValueId(defaultRateTable1, this.rateTable1Entries);
        // if the default is not in the list, pick the first list entry
        if (this.rateTable1Id < 0 && this.rateTable1Entries.length > 0) {
            this.rateTable1Id = this.rateTable1Entries[0].id;
        }

        // TODO: get default value from settings
        let defaultRateTable2 = "";

        // TODO: get this data from somewhere
        this.rateTable2Entries = new Array<IdNamePair>();
        this.rateTable2Entries.push({ id: -1, name: "" });//rateTable2Label });
        this.rateTable2Entries.push({ id: 1, name: "2017 RS Means Equipment Rates" });

        this.rateTable2Id = this.getDropDownValueId(defaultRateTable2, this.rateTable2Entries);
        // if the default is not in the list, pick the first list entry
        if (this.rateTable2Id < 0 && this.rateTable2Entries.length > 0) {
            this.rateTable2Id = this.rateTable2Entries[0].id;
        }
    }

    getDropDownValueId(selectedItem: string | undefined, collectionItems: IdNamePair[]): number {
        if (!selectedItem && selectedItem != "") // test for null and undefined
            return -1;

        let selectedItemPair = IdNamePair.getByName((collectionItems || new Array<IdNamePair>()), selectedItem);
        if (selectedItemPair) {
            return selectedItemPair.id;
        }
        return -1;
    }

    private projectId: number;
    private project: ProjectDto;

    onChangeRateTable1(selected: IdNamePair) {
        this.rateTable1Id = selected.id;
    }

    onChangeRateTable2(selected: IdNamePair) {
        this.rateTable2Id = selected.id;
    }

    onChangeEstimateType(selected: IdNamePair) {
        this.typeId = selected.id;
    }

    onChangeCurrency(selected: IdNamePair) {
        this.currencyId = selected.id;
    }

    private createEstimate() {

        if (this.name.hasValue)
            this.name.value = this.name.value.trim();

        let size = 0;
        if (this.size.value) {
            size = LocaleFormats.parseFloat(this.size.value);
        }

        let duration = 0;
        if (this.durationLogic.value) {
            duration = this.durationLogic.integerValue;
        }

        const estimate: EstimateDto = { projectId: this.projectId, name: this.name.value, unit: this.unit.value, size: size };
        const answers = new Array<object>();

        // Step 1 stuff

        if (this.rateTable1Id > 0)
            estimate.laborRateTable = IdNamePair.getById(this.rateTable1Entries, this.rateTable1Id).name;
        if (this.rateTable2Id > 0)
            estimate.equipmentRateTable = IdNamePair.getById(this.rateTable2Entries, this.rateTable2Id).name;
        if (this.typeId > 0)
        {
            const question = this.questions.mustFind(q => q.name == systemQuestionNames.estimateType);
            // MC expects array, even for single-select
            answers.push({ questionId: question.id, fieldType: question.fieldType, value: [this.typeId] });
        }

        // Step 2 stuff
        if (this.estimator && this.estimator.id)
        {
            const question = this.questions.mustFind(q => q.name == systemQuestionNames.leadEstimator);
            answers.push({ questionId: question.id, fieldType: question.fieldType, value: [this.estimator.id] });
        }

        // TODO: Validations
        if (this.bidDate)
            estimate.dateDue = this.bidDate;

        if (duration)
        {
            const question = this.questions.mustFind(q => q.name == systemQuestionNames.projectDuration);
            answers.push({ questionId: question.id, fieldType: question.fieldType, value: duration });
        }
        if (this.currencyId > 0)
        {
            const question = this.questions.mustFind(q => q.name == systemQuestionNames.baseCurrency);
            answers.push({ questionId: question.id, fieldType: question.fieldType, value: [this.currencyId] });
        }

        this.qnas.forEach(qna => {
            const question = qna.question;
            answers.push({ questionId: question.id, fieldType: question.fieldType, value: qna.value });
        });

        // Show status
        this.creating = true;
        // TODO: LOC
        this.showMessageMode = this.name.hasValue ? this.showMessageModes.creating : this.showMessageModes.creatingNoName;
        //this.message = this.name.hasValue ? this.nomenclature.estimatePhrases.creatingEstimate.format(this.name.value) : this.nomenclature.estimatePhrases.creatingEstimateNoArg;

        this.client.addEstimateWithAnswers(estimate, answers).subscribe(data => {
            this.creationCompleted(data);
            },
            error => {
                this.creationError(error);
            });
    }

    get estimateName(): string {
        let name = "";
        if (this.name.hasValue)
            name = this.name.value;

        return name;
    }

    creationCompleted(estimate: any) {
        this.creating = false;
        this.showMessageMode = this.name.hasValue ? this.showMessageModes.created : this.showMessageModes.createdNoName;
        //this.message = this.name.hasValue ? this.nomenclature.estimatePhrases.createdEstimate.format(this.name.value) : this.nomenclature.estimatePhrases.createdEstimateNoArg;

        this.router.navigate([`/projects/${this.projectId}/estimates/${estimate.id}/spreadsheet`]);
    }

    creationError(error) {
        // TODO
        console.log(error);
        alert(error);
    }

    // Location history dose n't have in  browser history object, When user right click menu to open link new tab, so that i have commented  location.back() line to redirect previous page,
    // Instead of that we get url check & manually redirect to use case page.
    cancel() {
        //this.location.back();
        if (this.router.url.match(this.dashboardEstimate)) {
            this.router.navigate(['/dashboard']);
        }
        else {
            if (!this.project.isPersonal)
                this.router.navigate([`/projects/${this.projectId}/estimates`]);
            else
                this.router.navigate([`/projects/${this.projectId}`]);
        }
    }

    private onKeyUp(event: KeyboardEvent) {
        switch (event.keyCode) {
            case Key.Escape:
                this.cancel();
                break;
        }
    }

    onTabKeyEscape(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.cancel();
        }
    }

    next() {
        const oldStep = this.step;
        super.next();

        if (this.step === oldStep) {
            this.createEstimate();
        }
    }

    // Smart Categories
    qnas: QnA[] = [];   //  For future custom SC
    questions: SmartCategoryQuestionDto[];

    onEstimatorSelected(selected: SuggestionSelection) {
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
        if (this.estimator == undefined || this.estimator == null) {
            // Yes, keep it on the list and create new one
            create = WizardHelper.Create;
        } else {
            const nameof = <T>(name: keyof T) => name;
            create = WizardHelper.prepareAddUpdate(this, name, nameof<EstimateCreationComponent>("estimator"), this.estimatorSearchProvider);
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

    // use arrow function to capture 'this' in case this function is as passed to a child component
    public errorMessageGetter = (code: string, args: object | string[]) => {
        let message = "";
        if (code) {
            if (this.errorMessagesComponent)
                message = this.errorMessagesComponent.get(code, args);
        }

        return message;
    };


    public showMessageModes = {
        creating: "creating",
        created: "created",
        creatingNoName: "creatingNoName",
        createdNoName: "createdNoName",
    }
}

class QnA {
    question: SmartCategoryQuestionDto;
    value: any;

    constructor(q: SmartCategoryQuestionDto) {
        this.question = q;

        switch (q.fieldType) {
            case SmartCategoryFieldType.Date:
                this.value = new Date();
                break;
            case SmartCategoryFieldType.Money:
            case SmartCategoryFieldType.Number:
                this.value = 0;
                break;
            case SmartCategoryFieldType.MultipleChoice:
                this.value = new Array<number>();
                if (!this.question.allowMultiSelect) {
                    const id = Object.throwIfUndefined(q.lookups)[0].id;
                    this.value.push(id);
                }
                break;
            case SmartCategoryFieldType.Text:
                this.value = "";
                break;
            case SmartCategoryFieldType.YesNo:
                this.value = false;
                break;
        }
    }
}

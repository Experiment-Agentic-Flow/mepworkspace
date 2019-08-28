import { TextInputLogic, TextInputLogicMode } from "../../common/components/TextInputLogic"
import { EstimateDto } from "./dto/Estimate"
import { EstimateUnitAbbreviationDto } from "./dto/EstimateUnitAbbreviation"

import { NameSearchProvider } from "../../../../../libs/twine-libraries/src/lib/common/autoComplete/SearchProviders"
import { LeadEstimatorDto } from "./dto/LeadEstimator"
import { WizardHelper } from "./ProjectCreationLogic";
import { ErrorStringFromTemplate } from "../../common/localization/ErrorStringFromTemplate"
import { NomenclatureManager, NomenclatureItems } from "../../common/localization/NomenclatureManager"

export class IdNamePair {
    id: number;
    name: string;

    static getById(items: IdNamePair[], id: number) {
        return items.mustFind(i => i.id == id);
    }

    static getByName(items: IdNamePair[], name: string) {
        return items.find(i => i.name == name);
    }
}

export class EstimateCreationLogic {

    // TODO: in theory we can have N cost categories, so we could have any number of rate tables types.  For now,
    // lets just support up to 4 on thestimate creation component
    private _rateTable1TypeName: string;
    private _rateTable2TypeName: string;
    private _rateTable3TypeName: string;
    private _rateTable4TypeName: string;

    public rateTable1Id: number;
    // TODO: Exact types
    public rateTable1Entries: IdNamePair[];

    public rateTable2Id: number;
    public rateTable2Entries: IdNamePair[];

    public typeId: number;
    public types: IdNamePair[];
    public currencyId: number;
    public currencies: IdNamePair[];
    public nomenclatureManager : NomenclatureManager
    public durationLogic: TextInputLogic;
    public size: TextInputLogic;
    public unit: TextInputLogic;
    public estimatorLogic: TextInputLogic;
    public estimator: LeadEstimatorDto;
    public estimatorSearchProvider: NameSearchProvider<LeadEstimatorDto>;

    constructor() {
        this.estimatorLogic = new TextInputLogic();
        this.estimatorSearchProvider = new NameSearchProvider<LeadEstimatorDto>();

        let duration = 365;
        this.durationLogic = new TextInputLogic(TextInputLogicMode.Integer);
        this.durationLogic.value = duration.toString();

        this.size = new TextInputLogic();
        this.unit = new TextInputLogic();

        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
        this.size.validatorKey = () => this.validateProjectSizeKey();
        this.unit.validatorKey = () => this.validateUnitKey();
        this.estimatorLogic.validatorKey = () => this.validateEstimatorKey();
        this.estimatorLogic.validatorBlur = () => this.validateEstimatorBlur();

        // TODO: get this info from the current DB (?) or somewhere, not sure yet
        this._rateTable1TypeName = "Labor";
        this._rateTable2TypeName = "Equipment";
        this._rateTable3TypeName = "";
        this._rateTable4TypeName = "";

        this.typeId = -1;
        this.types = [];

        this.currencyId = -1;
        this.currencies = [];
    }

    get nomenclatureAssetTypeEstimate(): string {
        if (this.nomenclatureManager)
            return this.nomenclatureManager.get(NomenclatureItems.AssetTypeEstimate);

        // fallback for testing
        return "Estimate";
    }

    // Shortcuts
    consts = estimateComponentConsts;

    // Creation steps from 1 to 2
    step = 1;

    get currentStepIsLast(): boolean {
        return this.step === 2;
    }

    get currentStepIsFirst(): boolean {
        return this.step === 1;
    }

    // Component title
    //get title(): string {
    //    return this.nomenclature[`titleStep${this.step}`];
    //}

    estimates: EstimateDto[];

    // Step 1 stuff
    // Estimate name
    name = new TextInputLogic();

    get toolTipEstimateName() { return this.name.hasValue ? this.name.value : ""; }

    // useful to have both a getter and function to resolve some issues for i18n in the html file
    get rateTable1TypeName(): string {return this._rateTable1TypeName; }
    public getRateTable1TypeName(): string {return this._rateTable1TypeName; }
    get rateTable2TypeName(): string {return this._rateTable2TypeName; }
    public getRateTable2TypeName(): string {return this._rateTable2TypeName; }
    get rateTable3TypeName(): string {return this._rateTable3TypeName; }
    public getRateTable3TypeName(): string {return this._rateTable3TypeName; }
    get rateTable4TypeName(): string {return this._rateTable4TypeName; }
    public getRateTable4TypeName(): string {return this._rateTable4TypeName; }

    public getInnerHtmlById(id: string): string {
        let innerHtml = "???";
        let element = document.getElementById(id);
        if (element)
            innerHtml = element.innerHTML;

        return innerHtml;
    }

    public tooltipEstimatorCombo(noItemsMessage: string): string {
        if (!this.estimatorSearchProvider.hasItems)
            return noItemsMessage;
        else if (this.estimatorLogic.hasValue)
            return this.estimatorLogic.value;
        else
            return "";
    }

    // Bid due date/time
    bidDate = new Date(Date.now());

    // TODO: create a better float validator
    private isFloat(text: string): boolean {
        // allow digits, spaces, commas, periods
        return text.match(/^[,0-9 \.]*$/) !== null;
    }

    private validateNumericKey(logic: TextInputLogic, isFloat: boolean): boolean {
        if (!logic.hasValue) {
            // Clear error for optional input
            logic.errorCode = "";
            return true;
        }

        // largest useful max integer is approx 9E^16, so we will go with 15 here
        // and for floats, 30 digits is quite reasonable
        let maxLength = isFloat ? 30 : 15;

        if (logic.value.length > maxLength) {
            logic.errorCode = "FieldDataError_FieldMustBeFewerChars";
            logic.errorArgs = { maxLength: maxLength };
            return false;
        }

        const res = isFloat ? this.isFloat(logic.value) : logic.value.isInt();

        logic.errorCode = res ? "" : "FieldDataError_FieldMustBeNumeric";
        return res;
    }

    //Assumption of project size field validation because its pretty similar to the project fields
    validateProjectSizeKey(): boolean {
        return this.validateNumericKey(this.size, true);
    }

    validateNameBlur(): boolean {
        // May use custom validator instead
        if (this.estimates && this.name.dirty) {
            let nameInUse = this.estimates.any(p => p.name === this.name.value);
            this.name.errorCode = nameInUse ? "FieldDataError_NameAlreadyExists" : "";
            this.name.errorArgs = { assetType: this.nomenclatureAssetTypeEstimate };

            if (this.name.hasError)
                return false;
        }
        return true;
    }

    validateNameKey(): boolean {
        /* for now we allow a blank name it appears
        if (!this.name.hasValue || this.name.value.trim() == "") {
            //this.name.errorMessage = ErrorStringFromTemplate.get("FieldDataError_NameRequired");
            this.name.errorCode = "FieldDataError_NameRequired";
            return false;
        }
        */

        if (this.name.hasValue) {
            const res = this.name.value.isAlphaNumericSpecials();
            if (!res) {
                this.name.errorCode = "FieldDataError_FieldMustBeSpecial";
                return false;
            }
        }

        this.name.errorCode = "";
        return true;
    }

    validateEstimatorKey(): boolean {
        return WizardHelper.validateAddressNameKey(this.estimatorLogic, this.consts.maxLengths.estimator);
    }

    validateEstimatorBlur(): boolean {
        return WizardHelper.validateMinLength(this.estimatorLogic, this.consts.minLengths.estimator)    }

    validateUnitKey(): boolean {
        let logic = this.unit;
        let maxLength = this.consts.maxLengths.projectUnit;
        if (!logic.hasValue) {
            // Clear error for optional input
            logic.errorCode = "";
            return true;
        }

        if (logic.value.length > maxLength) {
            logic.errorCode = "FieldDataError_FieldMustBeFewerChars";
            logic.errorArgs = { maxLength: maxLength };
            return false;
        }

        const res = logic.value.match(/^[a-zA-Z0-9 \.\/\^\$#%&\(\)\[\]@]*$/i) !== null;
        logic.errorCode = res ? "" : "FieldDataError_CharNotAllowed_Unit";
        return res;
    }

    get nextDisabled() {
        switch (this.step) {
            case 1:
                return this.name.hasError || this.size.hasError;
            default:
                return this.step2Disabled;
        }
    }

    get previousDisabled() {
        if (this.step === 2)
            return this.step2Disabled;
        return false;
    }

    private get step2Disabled() {
        return this.estimatorLogic.hasError || this.durationLogic.hasError;
    }

    previous() {
        --this.step;
    }

    next() {
        if (this.step < 2)
            ++this.step;
    }
}

export const estimateComponentConsts = {
    // these are element ids in the HTML that we reference for autocomplete
    autoCompleteIds: {
        estimator: "estimator",
    },

    maxLengths: {
        estimateName: 150, // TODO: I just made this up, there was no gudance in the .cs domain model or DB, must rectify that
        projectSize: 15, // numbers that are 15 chars or less can be reliably represented in a IEEE 64 bit float
        projectCode: 65,
        projectUnit: 65,
        estimator: 256,    // TODO: hopefully this gets changed to a non=power of 2 :)
        duration: 15, // numbers that are 15 chars or less can be reliably represented in a IEEE 64 bit float
    },

    minLengths: {
        estimator: 3,
    }
}

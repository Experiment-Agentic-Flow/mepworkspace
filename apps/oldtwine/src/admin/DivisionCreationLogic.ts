import { FileHelper } from "../common/utilities/FileHelper"
import { DivisionDto } from "../common/dto/Division"
import { ErrorStringFromTemplate } from "../common/localization/ErrorStringFromTemplate"
import { NomenclatureManager, NomenclatureItems } from "../common/localization/NomenclatureManager"
import {TextInputLogic} from "../common/components/TextInputLogic";
import { DivisionServiceClient } from "../common/serviceClients/DivisionServiceClient";

export const divisionConsts = {
    maxLengths: {
        name: 150,
        locality: 99,
        region: 99,
        email: 150
    },

    minLengths: {
        name: 3,
        locality: 3,
        region: 2,
        email: 5
    }
}

export class DivisionCreationLogic {
    public name: TextInputLogic;
    public region: TextInputLogic;
    public locality: TextInputLogic;
    public nomenclatureManager: NomenclatureManager
    public email: TextInputLogic;
    public isrowAdded: boolean = false;
    public waitingForAddNewRowToComplete: boolean;

    constructor() {
        this.name = new TextInputLogic();
        this.region = new TextInputLogic();
        this.locality = new TextInputLogic();
        this.email = new TextInputLogic();

        this.waitingForAddNewRowToComplete = false;

        this.name.validatorKey = () => this.validateNameKey();
        this.email.validatorBlur = () => this.validateEmailBlur();
        this.name.validatorBlur = () => this.validateNameBlur();
        this.region.validatorKey = () => this.validateRegionKey();
        this.locality.validatorKey = () => this.validateLocalityKey();
    }

    public consts = divisionConsts;
    allDivisions:DivisionDto[];

    get nomenclatureAssetTypeDivision(): string {
        if (this.nomenclatureManager)
            return this.nomenclatureManager.get(NomenclatureItems.AssetTypeDivision);

        // fallback for testing
        return "Division";
    }

    get toolTipDivisionName() { return this.name.hasValue ? this.name.value : ""; }

    get toolTipLocality() { return this.locality.hasValue ? this.locality.value : ""; }

    get toolTipRegion() { return this.region.hasValue ? this.region.value : ""; }

    get toolTipEmail() { return this.email.hasValue ? this.email.value : ""; }

    validateEmailBlur(): boolean {
        if (!this.email.hasValue) {// || this.isrowAdded) {
            // Clear error for optional input
            this.email.errorCode = "";
            return true;
        }
/*
        if (this.email.value.trim() == "") {
            this.email.errorCode = "FieldDataError_FieldIsRequired"; //this.nomenclature.errors.projectNameRequired;
            return false;
        }
*/
        // allow an empty field
        if (this.email.value.trim() == "") {
            this.email.errorCode = "";
            return true;
        }

        const res = this.email.value.isEmail();
        if (!res) {
            this.email.errorCode = "FieldDataError_InvalidEmailAddress";
            return false;
        }

        this.email.errorCode = "";
        return true;
    }

    validateNameKey(): boolean {
        if (this.name.dirty && this.name.value != undefined) {
            if (this.name.value.length > this.consts.maxLengths.name) {
                this.name.errorCode = "FieldDataError_FieldMustBeFewerChars";
                this.name.errorArgs = { maxLength: this.consts.maxLengths.name };
                return false;
            }
        }

        if (this.name.value == undefined || this.name.value.trim() == "") {
            this.name.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        const res = this.name.value.isAlphaNumericSpecials();
        if (!res) {
            this.name.errorCode = "FieldDataError_FieldMustBeSpecial";
            return false;
        }

        this.name.errorCode = "";
        return true;
    }

    validateNameBlur(): boolean {

        if (this.name.value == undefined || this.name.value.trim().length == 0) {
            this.name.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        if (this.name.dirty && this.name.value != undefined) {

            let trim = this.name.value.trim();
            if (this.name.value != trim)
                this.name.value = trim;

            // better to check min length on Blur rather than Key
            if (this.name.value.length < this.consts.minLengths.name) {
                this.name.errorCode = "FieldDataError_FieldMustBeMoreChars";
                this.name.errorArgs = { minLength: this.consts.minLengths.name };
                return false;
            }

            if (this.allDivisions && this.name.dirty) {
                let nameInUse = this.allDivisions.any(p => p.name === this.name.value);
                this.name.errorCode = nameInUse ? "FieldDataError_NameAlreadyExists" : "";
                this.name.errorArgs = { assetType: this.nomenclatureAssetTypeDivision };

                 if (this.name.hasError)
                    return false;
                }
            }

        this.name.errorCode = "";
        return true;
    }
    validateRegionKey(): boolean {

        if (this.region.value == undefined || this.region.value.trim() == "") {
            this.region.errorCode = "";
            return true;
        }

        const res = this.region.value.isAlphaNumericSpecials();
        if (!res) {
            this.region.errorCode = "FieldDataError_FieldMustBeSpecial";
            return false;
        }

        this.region.errorCode = "";
        return true;
    }

    validateLocalityKey(): boolean {

        if (this.locality.value == undefined || this.locality.value.trim() == "") {
            this.locality.errorCode = "";
            return true;
        }

        const res = this.locality.value.isAlphaNumericSpecials();
        if (!res) {
            this.locality.errorCode = "FieldDataError_FieldMustBeSpecial";
            return false;
        }

        this.locality.errorCode = "";
        return true;
    }
}


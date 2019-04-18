import { FileHelper } from "../../../common/utilities/FileHelper"
import { EstimateCostTypeDto } from "../../estimating/dto/EstimateCostType"
import { ErrorStringFromTemplate } from "../../../common/localization/ErrorStringFromTemplate"
import { NomenclatureManager, NomenclatureItems } from "../../../common/localization/NomenclatureManager"
import { TextInputLogic } from "../../../common/components/TextInputLogic";
import { EstimateCostTypeServiceClient } from "../../estimating/serviceClients/EstimateCostTypeServiceClient";

export const costTypeConsts = {
    maxLengths: {
        costtypename: 150,

    },

    minLengths: {
        costtypename: 3,

    }
}

export class CostTypeCreationLogic {
    public costCategoryName: TextInputLogic;
    public nomenclatureManager: NomenclatureManager
    public isrowAdded: boolean = false;
    public waitingForAddNewRowToComplete: boolean;

    constructor() {
        this.costCategoryName = new TextInputLogic();
        this.waitingForAddNewRowToComplete = false;
        this.costCategoryName.validatorKey = () => this.validateNameKey();

    }

    public consts = costTypeConsts;

    allCostTypes: EstimateCostTypeDto[];

    get toolTipcostCategoryName() { return this.costCategoryName.hasValue ? this.costCategoryName.value : ""; }

    validateNameKey(): boolean {
        if (this.costCategoryName.dirty && this.costCategoryName.value != undefined) {
            if (this.costCategoryName.value.length > this.consts.maxLengths.costtypename) {
                this.costCategoryName.errorCode = "FieldDataError_FieldMustBeFewerChars";
                this.costCategoryName.errorArgs = { maxLength: this.consts.maxLengths.costtypename };
                return false;
            }
        }

        if (this.costCategoryName.value == undefined || this.costCategoryName.value.trim() == "") {
            this.costCategoryName.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        const res = this.costCategoryName.value.isAlphaNumericSpecials();
        if (!res) {
            this.costCategoryName.errorCode = "FieldDataError_FieldMustBeSpecial";
            return false;
        }

        this.costCategoryName.errorCode = "";
        return true;
    }

    validateNameBlur(): boolean {

        if (this.costCategoryName.value == undefined || this.costCategoryName.value.trim().length == 0) {
            this.costCategoryName.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        if (this.costCategoryName.dirty && this.costCategoryName.value != undefined) {

            let trim = this.costCategoryName.value.trim();
            if (this.costCategoryName.value != trim)
                this.costCategoryName.value = trim;

            // better to check min length on Blur rather than Key
            if (this.costCategoryName.value.length < this.consts.minLengths.costtypename) {
                this.costCategoryName.errorCode = "FieldDataError_FieldMustBeMoreChars";
                this.costCategoryName.errorArgs = { minLength: this.consts.minLengths.costtypename };
                return false;
            }

            //if (this.allCostTypes && this.costtype.dirty) {
            //    let nameInUse = this.allCostTypes.any(p => p.costtype === this.costtype.value);
            //    this.costtype.errorCode = nameInUse ? "FieldDataError_NameAlreadyExists" : "";
            //    this.costtype.errorArgs = { assetType: this.nomenclatureAssetTypeDivision };

            //    if (this.costtype.hasError)
            //        return false;
            //}
        }

        this.costCategoryName.errorCode = "";
        return true;
    }

}


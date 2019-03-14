import { NomenclatureItems, NomenclatureManager } from "../../../common/localization/NomenclatureManager";
import { TextInputLogic } from "../../../common/components/TextInputLogic";
import { EstimateDto } from "../../estimating/dto/Estimate";
import { EstimateServiceClient } from "../../estimating/serviceClients/EstimateServiceClient";

export const CostLibraryCreationComponentConsts = {
    maxLengths: {
        costLibraryName: 100,
    },
    minLengths: {
        LibraryName: 3,
    }
}

export class CostLibraryCreationLogic {
    nomenclatureManager: NomenclatureManager;
    consts = CostLibraryCreationComponentConsts;
    public name: TextInputLogic;
    costLibraries: EstimateDto[];
    private Id: number;
    private defaultName: string = "Cost Library [{0}]";

    constructor(private readonly client: EstimateServiceClient) {
        this.name = new TextInputLogic();

        String.prototype.format = function () {
            let value = this;
            for (var arg in arguments) {
                value = value.replace("{" + arg + "}", arguments[arg])
            }
            return value;
        }
        this.name.validatorKey = () => this.validateNameKey();
        this.name.validatorBlur = () => this.validateNameBlur();
    }



    validateNameBlur(): boolean {
        if (this.costLibraries && this.name.dirty) {
            let nameInUse = this.costLibraries.any(p => p.name === this.name.value);
            this.name.errorCode = nameInUse ? "FieldDataError_NameAlreadyExists" : "";
            this.name.errorArgs = { assetType: this.nomenclatureAssetTypeCostLibrary };

            if (this.name.hasError)
                return false;
        }
        return true;
    }

    createCostLibraryName() {
        this.Id = 1;

        if (this.costLibraries) {
            while (true) {
                var existData = this.costLibraries.find(x => x.name === this.defaultName.format(this.Id.toString()));
                if (!existData) {
                    this.name.value = this.defaultName.format(this.Id.toString());
                    return;
                }
                else {
                    this.Id++;
                }
            }
        }
        else {
            this.name.value = this.defaultName.format(this.Id.toString());
            return;
        }
    }

    get nomenclatureAssetTypeCostLibrary(): string {
        if (this.nomenclatureManager)
            return this.nomenclatureManager.get(NomenclatureItems.AssetTypeCostLibrary);
        return "Cost Library";
    }

    // Creation steps from 1 to 2
    step = 1;

    get toolTipCostLibraryName() { return this.name.hasValue ? this.name.value : ""; }

    //Cost Library Name field Validation
    validateNameKey(): boolean {
        if (!this.name || this.name.value.trim() == "") {
            this.name.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }
        if (this.name.value.length > this.consts.maxLengths.costLibraryName) {
            this.name.errorCode = "FieldDataError_FieldMustBeFewerChars";
            this.name.errorArgs = { maxLength: this.consts.maxLengths.costLibraryName };
            return false;
        }
        if (this.name.value.length > 0 && this.name.value.length < this.consts.minLengths.LibraryName) {
            this.name.errorCode = "FieldDataError_FieldMustBeMoreChars";
            this.name.errorArgs = { minLength: this.consts.minLengths.LibraryName };
            return false;
        }

        this.name.errorCode = "";
        return true;
    }

    //Creation Wizard Steps Defined
    get currentStepIsLast(): boolean {
        return this.step === 2;
    }

    get currentStepIsFirst(): boolean {
        return this.step === 1;
    }

    previous() {
        --this.step;
    }

    next() {
        if (this.step < 2)
            ++this.step;
    }

    //Disable buttons when error occurs in CS name field

    get createButtonDisabled() {
        if (this.step === 2)
            return this.buttonDisabled;
        return false;
    }

    private get buttonDisabled() {
        return this.name.hasError;
    }
}



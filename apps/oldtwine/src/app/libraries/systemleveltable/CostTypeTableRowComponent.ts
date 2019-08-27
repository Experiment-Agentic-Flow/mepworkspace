import { Router } from "@angular/router";
import { NomenclatureManager } from "../../../common/localization/NomenclatureManager";
import { DropdownItem } from "../../../common/components/BaseDropdown"
import { ErrorMessagesComponent } from "../../../common/components/ErrorMessagesComponent";
import { EstimateCostTypeDto } from "../../estimating/dto/EstimateCostType";
import { Component, ViewChild, Input, Output, EventEmitter } from "@angular/core";
import { TextInputLogic } from "../../../common/components/TextInputLogic";
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarEntryActionType, SnackbarEntryMessageType } from "../../../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry";
import { SnackbarService } from "../../../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarService";
import { LocalizationManager } from "../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
import { WaitingTextLogic } from "../../../../../../libs/twine-libraries/src/lib/common/WaitingTextLogic";
import { EstimateCostTypeServiceClient } from "../../estimating/serviceClients/EstimateCostTypeServiceClient";
import { CostTypeCreationLogic } from "./CostTypeCreationLogic";

export class CostTypeDto {
    constructor(_id: number, _name: string) {
        this.id = _id;
        this.name = _name;
    }

    id?: number;
    name?: string;
}

@Component({
    selector: "cost-type-table-row",
    templateUrl: "./CostTypeTableRowComponent.html",
    styleUrls: [
        "./CostTypeTableRowComponent.css"
    ]
})
export class CostTypeTableRowComponent extends CostTypeCreationLogic {
    //CostCategory: EstimateCostTypeDto;
    name: TextInputLogic;
    static readonly constRouter = "costcategories";

    nomenclatureManager: NomenclatureManager;
    @ViewChild(ErrorMessagesComponent, { static: false })
    errorMessagesComponent: ErrorMessagesComponent;

    @Output()
    onMoreMenu = new EventEmitter<string>();

    @Input()
    moreMenuItems: DropdownItem[];
    @Input()
    allCostCategories: EstimateCostTypeDto[];
    @Input()
    NomenTitle: string;
    @Input()
    headerColumnWidth: string;
    @Output()
    onNewRow = new EventEmitter<any>();

    @Output()
    onUpdatedRow = new EventEmitter<any>();

    @Input()
    costCategory: EstimateCostTypeDto;
    setFocusOnId: string;
    loadingCostTypes: WaitingTextLogic;
    costTypes: any[] = [];

    constructor(
        private router: Router,
        private costserviceclient: EstimateCostTypeServiceClient,
        private readonly _snackbarService: SnackbarService) {
        super();
        this.name = new TextInputLogic();

        this.costTypes.push(new CostTypeDto(1, "Labor"));
        this.costTypes.push(new CostTypeDto(2, "Equipment"));
        this.costTypes.push(new CostTypeDto(3, "Material"));
        this.costTypes.push(new CostTypeDto(4, "Subcontractor"));
        this.costTypes.push(new CostTypeDto(5, "Other"));
    }

    ngOnInit(): void {

        // TODO: this should not happen, for now carry on
        if (!this.costCategory)
            this.costCategory = new EstimateCostTypeDto();
        this.name.setInitialValue(this.costCategory.name);

    }

    get nomenclatureAssetTypeCostCategory(): string {
        //if (this.nomenclatureManager)
        //return this.nomenclatureManager.get(NomenclatureItems.AssetTypeCostCategory);

        return "CostCategory";
    }


    get isNewRow(): boolean {
        return this.costCategory.isNewCostCategory;
    }

    get getColor() {
        if (this.isNewRow) {
            return "rgb(207, 225, 238)";
        } else {
            return "";
        }
    }

    get borderBottom() {
        if (this.isNewRow) {
            return "none";
        } else {
            return null;
        }
    }


    get moreMenuItemsToDisplay(): DropdownItem[] {
        const available: DropdownItem[] = [];
        const canDelete = !(this.costCategory.pendingDelete || this.costCategory.pendingDuplicate);
        const canDuplicate = !(this.costCategory.isNewCostType ||
            this.costCategory.isNewCostType ||
            this.costCategory.pendingDuplicate);

        if (canDuplicate) {
            const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
            available.push(duplicateEntry);
        }

        if (canDelete) {
            const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
            available.push(deleteEntry);
        }

        return available;
    }

    applyNameChanges() {
        //this.isrowAdded = true;
        if (this.name.hasError) {
            return;
        }


        if (this.name.value == undefined)
            return;

        // ValidateBlur should catch this case, but let make sure an empty string or all blanks never makes it out alive.
        if (this.name.value != undefined) {
            const trim = this.name.value.trim();
            if (trim.length == 0)
                return;
        }

        if (this.isNewRow) {
            const estimatedto = new EstimateCostTypeDto();
            estimatedto.name = this.name.value;

            this.costserviceclient.add(estimatedto).subscribe(
                (data: EstimateCostTypeDto) => {
                    Object.assign(this.costCategory, data);
                    const indexOfNew = this.allCostCategories.findIndex(s => s.isNewCostCategory);
                    if (indexOfNew >= 0)
                        this.allCostCategories.splice(indexOfNew, 1, this.costCategory);

                    this.onNewRow.emit(this.costCategory.id);
                },
                error => {
                    this.costserviceclient.logError(" error occured in adding costcategory", error);
                    this.showSnackbarError("CostTypeTableRowComponent_costCategoryCreateFailed", [estimatedto.name || ""]);
                    const nameTextInputId = `costcategory-name-${estimatedto.id}`;
                    const nameTextInput = document.getElementById(nameTextInputId) as HTMLElement;
                    if (nameTextInput)
                        nameTextInput.focus();
                });
        } else {
            const nameof = <T>(name: keyof T) => name;
            this.applyChanges(this.name, nameof<EstimateCostTypeDto>("name"));
        }

    }


    applyChanges(textLogic: TextInputLogic, costFieldName: string) {
        if (this.isNewRow) {
            return;
        }

        if (textLogic.value == undefined) {
            return;
        }

        const costField = this.costCategory[costFieldName];
        const trim = textLogic.value.trim();
        if (costField == undefined && trim == "")
            return;

        if (costField == trim)
            return;

        // if the trim is diff from what the user entered, force the trim into the textInput
        if (trim != textLogic.value)
            textLogic.setValueDirect(trim);

        const values = new EstimateCostTypeDto();
        values[costFieldName] = trim;
        this.costCategory[costFieldName] = trim;
        this.costserviceclient.update(this.costCategory.id, values).subscribe(
            data => {
                this.onUpdatedRow.emit(this.costCategory);
            },
            error => {
                this.costserviceclient.logError(" error occured in updating costcategory", error);
            });
    }

    moreClicked(key: string) {
        if (this.costCategory.isNewCostCategory && key != MoreKeys.Delete)
            return;

        if (this.costCategory.isLocked && key == MoreKeys.Delete)
            return;
        this.onMoreMenu.emit(key);
    }

    private showSnackbarError(messageId: string, messageArgs: string[]) {
        this._snackbarService.show(CostTypeTableRowComponent.constRouter,
            SnackbarEntryMessageType.Error,
            LocalizationManager.getElementText(messageId, messageArgs),
            SnackbarEntryActionType.None);
    }


}

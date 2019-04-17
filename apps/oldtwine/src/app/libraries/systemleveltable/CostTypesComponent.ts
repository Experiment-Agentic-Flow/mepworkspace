import { Component, Input } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { Location } from "@angular/common";
import { OnInit } from "@angular/core";
import { DateTimeFormats } from "../../../common/localization/DateTimeFormats";
import { LocalizationManager } from "../../../common/localization/LocalizationManager";
import { NomenclatureItems, NomenclatureManager } from "../../../common/localization/NomenclatureManager";
import { BehaviorSubject, concat } from "rxjs";
import { Key } from "wijmo/wijmo";
import { DropdownItem } from "../../../common/components/BaseDropdown"
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { EstimateCostTypeDto } from "../../estimating/dto/EstimateCostType";
import { EstimateCostTypeServiceClient } from "../../estimating/serviceClients/EstimateCostTypeServiceClient";
import { SnackbarEntryActionType,SnackbarEntry,SnackbarEntryMessageType } from "../../../common/snackbar/SnackbarEntry";
import {SnackbarService} from "../../../common/snackbar/SnackbarService";

@Component({
    selector: 'cost-type',
    templateUrl: './CostTypesComponent.html',
    styleUrls: [
        "./CostTypesComponent.css"
    ]
})
export class CostTypesComponent {
    sortColumn: string;
    sortMode: boolean;
    @Input() NomenTitle: string;
    menuItems: DropdownItem[] = [];
    getElementText = LocalizationManager.getElementText;
    costCategories: EstimateCostTypeDto[] = [];
    public setFocusOnId: string;
    static readonly constRouter = "cost";

    constructor(
        public readonly dateTimeFormats: DateTimeFormats,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly _snackbarService: SnackbarService,
        private costtypeservice: EstimateCostTypeServiceClient) {
        this.sortColumn = "lastModified";
        this.sortMode = true;

        this.costtypeservice.get().subscribe(results => {
            console.log(results);
            this.costCategories = results;
            /*
            var _this = this;
            results.forEach(function (value) {

                _this.costCategories.push(value);
            });
            */
        });
    }

    ngAfterViewChecked() {
        if (this.setFocusOnId) {
            let id = this.setFocusOnId;
            this.setFocusOnId = "";
            let element = document.getElementById(id);
            if (element)
                element.focus();
        }
    }

    addCostCategory() {
        const costtypes = new EstimateCostTypeDto();

        this.costCategories.push(costtypes);
        this.scrollToBottom();
        this.setFocusOnId = "costtypes-name" + costtypes.id;
    }

    private scrollToBottom() {
        // Scroll to div's bottom
        const elem = document.getElementById("div-costCategory-table") as HTMLElement;
        elem.scrollTop = elem.scrollHeight;
    }

    moreClicked(key: string, costCategory: EstimateCostTypeDto) {
        switch (key) {
        case MoreKeys.Delete:
            this.deleteCostCategory(costCategory);
            break;
        case MoreKeys.Duplicate:
            this.duplicateCostCategory(costCategory);
            break;
        }
    }

    get moreMenuItemsToDisplay(): DropdownItem[] {
        const available: DropdownItem[] = [];
        const duplicateEntry = new DropdownItem(LocalizationManager.getElementText("Duplicate"));
        duplicateEntry.key = MoreKeys.Duplicate;
        available.push(duplicateEntry);

        if (this.costCategories.length !== 1) {
            const deleteEntry = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
            deleteEntry.key = MoreKeys.Delete;
            available.push(deleteEntry);
        }
        return available;
    }

    private deleteCostCategory(costCategory: EstimateCostTypeDto) {
        // prevent deleting while a delete already in progress
        if (costCategory.pendingDelete) {
            console.log("skipped deleting costtype: " + costCategory.name);
            return;
        }

        if (costCategory.isNewCostCategory) {
            costCategory.pendingDelete = true;
            this.divisionDeleted(costCategory);
            return;
        }

        const id = Object.throwIfUndefined(costCategory.id);
        costCategory.pendingDelete = true;
        for (var i = 0; i < this.costCategories.length; i++) {
            if (id === this.costCategories[i].id) {
                costCategory = this.costCategories[i];
                console.log(costCategory);
                this.costtypeservice.delete(id).subscribe(
                    () => this.divisionDeleted(costCategory),

                    error => {
                        /*
                        if (error.error && error.error.ErrorCode === EstimateCostTypeDto.errors.cantDeleteWithUsers) {
                            if (confirm(error.error.ErrorMessage))
                                this.forceDeleteDivision(costCategory);
                        } else {
                            this.costtypeservice.logError(`Error deleting division: ${costCategory.name}`, error);
                            this.showSnackbarError("AdminCompanyComponent_DivisionDeleteFailed", [costCategory.name], SnackbarEntryActionType.None);
                        }
                        */
                        this.costtypeservice.logError(`Error deleting costcategory: ${costCategory.name}`, error);
                        this.showSnackbarError("CostTypesComponent_CostCategoryDeleteFailed", [costCategory.name], SnackbarEntryActionType.None);
                    }
                );
            }
        }

    }

    duplicateCostCategory(costCategory: EstimateCostTypeDto) {
        // Do nothing for new role (before name entered)
        if (costCategory.isNewCostCategory)
            return;

        // prevent duplicating while a duplicate already in progress
        if (costCategory.pendingDuplicate || costCategory.pendingDelete) {
            console.log("skipped duplicating costtype: " + costCategory.name);
            return;
        }

        console.log("begin duplicating costtype: " + costCategory.name);
        this.costtypeservice.duplicate(costCategory.id)
            .pipe()
            .subscribe(
                data => {
                    const duplicate: EstimateCostTypeDto = data;
                    console.log("success duplicating: " + costCategory.name);

                    costCategory.pendingDuplicate = false;
                    this.costCategories.push(duplicate);
                    this.showSnackbar("CostTypesComponent_DivisionDuplicated", [costCategory.name], SnackbarEntryActionType.Undo, { action: MoreKeys.Duplicate, costCategoryId: duplicate.id });
                    this.scrollToBottom();
                    //this.setFocusOnId = "division-name-" + duplicate.id;
                },
                error => {
                    costCategory.pendingDuplicate = false;
                    this.costtypeservice.logError(`Error duplicating costcategory: ${costCategory.name}`, error);
                    this.showSnackbarError("CostTypesComponent_CostCategoryDuplicateFailed", [costCategory.name], SnackbarEntryActionType.Retry, (data) => this.duplicateCostCategory(data), costCategory);
                }
            );
    }

    private divisionDeleted(costCategory: EstimateCostTypeDto) {
        // Can't undo delete since its users are moved
        console.log("success deleting costtype: " + costCategory.name);
        costCategory.pendingDelete = false;
        this.costCategories.remove(costCategory);
        if (!costCategory.isNewCostCategory) {
            this.showSnackbar("CostTypesComponent_CostTypeDeleted",
                [costCategory.name],
                SnackbarEntryActionType.Undo,
                { action: MoreKeys.Delete, costCategory: costCategory });
        }
        this.scrollToBottom();
    }

    private onSnackbarUndo(data: any) {
        switch (data.action) {
        case MoreKeys.Delete:
            // Undoing delete, so we need to re-add the division.
            const costCategory = (data.costCategory as EstimateCostTypeDto);
            costCategory.id = 0;
            this.costtypeservice.add(costCategory).subscribe(
                data => {
                    // add back role
                    costCategory.id = Object.throwIfUndefined(data.id);
                    this.costCategories.push(costCategory);

                    // and its permissions because API won't do it

                },
                error => {
                    this.costtypeservice.logError(`Error restoring division ${costCategory.name}`, error);
                }
            );
            break;
        case MoreKeys.Duplicate:
            // Undoing duplicate, so must delete the duplicated divison.
                const duplicateCostCategory = this.costCategories.mustFind(d => d.id === data.costCategoryId);
            duplicateCostCategory.pendingDelete = true;
            this.costtypeservice.delete(duplicateCostCategory.id).subscribe(
                () => {
                    duplicateCostCategory.pendingDelete = false;
                    this.costCategories.remove(duplicateCostCategory);
                },
                error => {
                    duplicateCostCategory.pendingDelete = false;
                    this.costtypeservice.logError(
                        `Error undoing duplicate (i.e. deleting) cost category: ${duplicateCostCategory.name}`,
                        error);
                }
            );
            break;
        }
    }
    costCategoryAdded(id: number) {
        this.showSnackbar("CostTypesComponent_DivisionAdded", [], SnackbarEntryActionType.None, undefined);
    }

    costCategoryUpdated(_costCategory: EstimateCostTypeDto) {
        for (var i = 0; i < this.costCategories.length; i++) {
            if (_costCategory.id === this.costCategories[i].id) {
                this.costCategories[i] = _costCategory;
                console.log(_costCategory);
            }
        }
        this.showSnackbar("CostTypesComponent_DivisionUpdated", [], SnackbarEntryActionType.None, undefined);
    }

    showSnackbarError(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, action: (((data) => void) | undefined) = undefined, data: any = undefined) {
        this._snackbarService.show(CostTypesComponent.constRouter, SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => { if (action) action(data); }, data);
    }

    showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
        this._snackbarService.show(CostTypesComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
    }

    sortRecentRegister(key, order) {
        this.sortColumn = key;
        if ((this.sortMode && order === "asc") || (!this.sortMode && order === "desc")) {
            this.sortMode = !this.sortMode
        } else {
            if (order === "asc")
                this.sortMode = true;
            else
                this.sortMode = false;
        }
        this.sortRecent(p => p[key], this.sortMode);

    }

    sortRecent<T>(prop: (c: EstimateCostTypeDto) => T, order: true | false): void {
        this.costCategories.sort((a, b) => {
            let propa: any;
            let propb: any;
            if (typeof prop(a) == "string" && prop(a) && prop(b)) {
                propa = prop(a).toString().toLowerCase();
                propb = prop(b).toString().toLowerCase();
            } else {
                propa = prop(a);
                propb = prop(b);
            }

            if (propa < propb)
                return -1;
            if (propa > propb)
                return 1;
            return 0;
        });

        if (!order) {
            this.costCategories.reverse();
        }
    }

}

import { Component, OnInit, ViewChild, Input, Output, EventEmitter } from "@angular/core";
import { ErrorMessagesComponent } from "../common/components/ErrorMessagesComponent";
import { DivisionDto } from "../common/dto/Division";
import { TextInputLogic, TextInputLogicMode } from "../common/components/TextInputLogic";
import { DivisionServiceClient } from "../common/serviceClients/DivisionServiceClient";
import { HttpErrorResponse } from "@angular/common/http";
import { throwError } from "rxjs";
import { DivisionCreationLogic } from "./DivisionCreationLogic";
import { DropdownItem } from "../common/components/BaseDropdown"
import { Division } from "./Division";
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarEntryActionType, SnackbarEntryMessageType } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry";
import { SnackbarService } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarService";
import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";

@Component({
    selector: "[division-row]",
    templateUrl: "./DivisionRowComponent.html",
    styleUrls: [
        "./RoleShared.css",
        "./DivisionRowComponent.css"
    ]
})
export class DivisionRowComponent extends DivisionCreationLogic implements OnInit {
    static readonly constRouter = "divisions";

    @ViewChild(ErrorMessagesComponent, { static: false }) errorMessagesComponent: ErrorMessagesComponent;

    @Input() division: Division;
    @Input() allDivisions: Division[];
    @Input() moreMenuItems: DropdownItem[];

    @Output() onNewRow = new EventEmitter<number>();
    @Output() onUpdatedRow = new EventEmitter<Division>();
    @Output() onMoreMenu = new EventEmitter<string>();

    constructor(private _divisionClient: DivisionServiceClient,
                private readonly _snackbarService: SnackbarService) {
        super();

    }

    ngOnInit(): void {

        // TODO: this should not happen, for now carry on
        if (!this.division)
            this.division = new Division();
        if (this.division.name === 'Corporate Headquarters') {
            this.division.isDefault = true;
        }
        this.name.setInitialValue(this.division.name);
        this.region.setInitialValue(this.division.region || "");
        this.locality.setInitialValue(this.division.locality || "");
        this.email.setInitialValue(this.division.email || "");
    }

    get isNewRow(): boolean {
        return this.division.isNewDivision;
    }
    get isLocked(): boolean {
        return this.division.isLocked;
    }
    get moreMenuItemsToDisplay(): DropdownItem[] {
        const available: DropdownItem[] = [];
        const canDelete = !(this.division.pendingDelete || this.division.pendingDuplicate);
        const canDuplicate = !(this.division.isNewDivision || this.division.pendingDelete || this.division.pendingDuplicate);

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

    get getColor() {
        if (this.isNewRow) {
            return 'rgb(207, 225, 238)';
        } else {
            return '';
        }
    }
    get borderBottom() {
        if (this.isNewRow) {
            return 'none';
        } else {
            return null;
        }
    }

/*
    focusout() {
        this.division.email = this.email.value;
        this.division.name = this.name.value;
        this.division.region = this.region.value;
        this.division.locality = this.locality.value;
        //this.upDatedUser.emit(this.user);
        // this.onNewRow.emit(this.division);

    }
*/
    applyNameChanges() {
        //this.isrowAdded = true;
        if (this.name.hasError) {
            return;
        }
/*
        if (this.name.value == undefined ||
            this.email.value == undefined ||
            this.locality.value == undefined ||
            this.region.value == undefined) {
            return;
        }
*/

        if (this.name.value == undefined)
            return;

        // ValidateBlur should catch this case, but let make sure an empty string or all blanks never makes it out alive.
        if (this.name.value != undefined) {
            let trim = this.name.value.trim();
            if (trim.length == 0)
                return;
        }
/*
        if (this.email.value != undefined) {
            let trim = this.email.value.trim();
            if (trim.length == 0)
                return;
        }

        if (this.locality.value != undefined) {
            let trim = this.locality.value.trim();
            if (trim.length == 0)
                return;
        }

        if (this.region.value != undefined) {
            let trim = this.region.value.trim();
            if (trim.length == 0)
                return;
        }

        this.waitingForAddNewRowToComplete = true;
        if (this.isNewRow) {
            if (this.waitingForAddNewRowToComplete) {
                //let updateRoleName = new UpdateDivisionName(this, this.name.value);
                this.division.name = this.name.value;
                this.division.region = this.region.value;
                this.division.email = this.email.value;
                this.division.locality = this.locality.value;
                this.onNewRow.emit(this.division);
            }
        }
*/
        if (this.isNewRow) {
            let divisionDto = new DivisionDto();
            divisionDto.name = this.name.value;
            divisionDto.region = this.region.value;
            divisionDto.email = this.email.value;
            divisionDto.locality = this.locality.value;
            this._divisionClient.add(divisionDto).subscribe(
                (data: DivisionDto) => {
                    Object.assign(this.division, data);
                    let indexOfNew = this.allDivisions.findIndex(s => s.isNewDivision);
                    if (indexOfNew >= 0)
                        this.allDivisions.splice(indexOfNew, 1, this.division);

                    this.onNewRow.emit(this.division.id);
                },
                error => {
                    this._divisionClient.logError(" error occured in adding division", error);
                    this.showSnackbarError("DivisionComponent_DivisionCreateFailed", [divisionDto.name || ""]);
                    const nameTextInputId = "division-name-" + divisionDto.id;
                    const nameTextInput = document.getElementById(nameTextInputId) as HTMLElement;
                    if (nameTextInput)
                        nameTextInput.focus();
                });
        } else {
            const nameof = <T>(name: keyof T) => name;
            this.applyChanges(this.name, nameof<DivisionDto>("name"));
        }

    }

    applyChanges(textLogic: TextInputLogic, divisionFieldName: string) {
        if (this.isNewRow) {
            return;
        }

        if (textLogic.value == undefined) {
            return;
        }

        let divisionField = this.division[divisionFieldName];
        let trim = textLogic.value.trim();
        if (divisionField == undefined && trim == "")
            return;

        if (divisionField == trim)
            return;

        // if the trim is diff from what the user entered, force the trim into the textInput
        if (trim != textLogic.value)
            textLogic.setValueDirect(trim);

        let values = new DivisionDto();
        values[divisionFieldName] = trim;
        this.division[divisionFieldName]=trim
        this._divisionClient.update(this.division.id, values).subscribe(
            data => {
                this.onUpdatedRow.emit(this.division);
            },
            error => {
                this._divisionClient.logError(" error occured in updating division", error);
            });
    }

    applyLocalityChanges() {
        const nameof = <T>(name: keyof T) => name;
        this.applyChanges(this.locality, nameof<DivisionDto>("locality"));
    }

    applyRegionChanges() {
        const nameof = <T>(name: keyof T) => name;
        this.applyChanges(this.region, nameof<DivisionDto>("region"));
    }

    applyEmailChanges() {
        const nameof = <T>(name: keyof T) => name;
        this.applyChanges(this.email, nameof<DivisionDto>("email"));
    }

    public handleError(error: HttpErrorResponse) {
        // TODO: Should we create some sort of standard error handler?
        // The rxjs include retry methods if we want to try again.
        this._divisionClient.logError(error.message, error);
        // TODO: Report error in snackbar?
        return throwError(`Oops.  Something went wrong. ${error.error.ErrorMessage}`);
    }

    moreClicked(key: string) {
        if (this.division.isNewDivision && key != MoreKeys.Delete)
            return;

        if (this.division.isLocked && key == MoreKeys.Delete)
            return;
        this.onMoreMenu.emit(key);
    }

    private showSnackbarError(messageId: string, messageArgs: string[]) {
        this._snackbarService.show(DivisionRowComponent.constRouter, SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.None);
    }

}



import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { TextInputLogic } from "../common/components/TextInputLogic";
import { Role } from "./Role";
import { RoleDto } from "../common/dto/Role";
import { RoleServiceClient } from "../common/serviceClients/RoleServiceClient";
import { HttpErrorResponse } from "@angular/common/http";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { RoleHelper, AdminRowColors } from "./RoleHelper";
import { roleConsts } from "./RoleRowComponent";

// [] is required in selector for the component to be used as table row
@Component({
    selector: "[role-desc]",
    templateUrl: "./RoleDescComponent.html",
    styleUrls: [
        "./RoleShared.css",
        "./RoleDescComponent.css"
    ]
})
export class RoleDescComponent implements OnInit {
    @Input() role: Role;
    @Input() totalCols: number;
    @Output() onUpdateRole = new EventEmitter<number>();

    public descriptionLogic: TextInputLogic = new TextInputLogic();
    public consts = roleConsts;

    constructor(
        readonly helper: RoleHelper,
        private readonly _roleClient: RoleServiceClient) {
        this.descriptionLogic.validatorKey = () => this.validateDescriptionKey();
    }

    ngOnInit() {
        this.descriptionLogic.setInitialValue(this.role.description);
    }

    get roleClient(): RoleServiceClient {
        return this._roleClient;
    }

    get isLocked(): boolean {
        return this.role.isLocked;
    }

    bgClr() {
        if (this.role.isNewRole || this.helper.isHiliting(this.role))
            return AdminRowColors.hiliteColor;
        return "#E8E8E8";
    }

    validateDescriptionKey(): boolean {
        if (this.descriptionLogic.value && this.descriptionLogic.value.length > this.consts.maxLengths.description) {
            this.descriptionLogic.errorCode = "FieldDataError_FieldMustBeFewerChars";
            this.descriptionLogic.errorArgs = { maxLength: this.consts.maxLengths.description};
            return false;
        }

        this.descriptionLogic.errorCode = "";
        return true;
    }

    applyDescriptionChanges() {

        if (this.descriptionLogic.hasError) {
            return;
        }

        if (this.role.description != this.descriptionLogic.value
            && this.descriptionLogic.value != undefined) {

            let updateRoleDescription = new UpdateRoleDescription(this, this.descriptionLogic.value);

            if (this.role.isNewRole) {
                console.log("queue updateRoleDescription: " + this.descriptionLogic.value + " at " + DateText.now());
                // The role does not exist yet on the server, queue up the change
                this.role.queuedChanges.push(updateRoleDescription);
            } else {
                console.log("immediate updateRoleDescription: " + this.descriptionLogic.value + " at " + DateText.now());
                updateRoleDescription.update();
            }
        }
    }


    public handleError(error: HttpErrorResponse) {
        // TODO: Should we create some sort of standard error handler?
        // The rxjs include retry methods if we want to try again.
        this._roleClient.logError(error.message, error);
        // TODO: Report error in snackbar?
        return throwError(`Oops.  Something went wrong. ${error.error.ErrorMessage}`);
    }
}


class UpdateRoleDescription {

    public update: () => void;

    constructor(
        private _roleDescComponent: RoleDescComponent,
        private _newDescription: string) {
        //private _input: HTMLInputElement) {

        this.update = () => {
            let role = this._roleDescComponent.role;
            let client = this._roleDescComponent.roleClient;
            let newDescription = this._newDescription;
            let roleDto = new RoleDto();
            roleDto.description = newDescription;

            console.log("begin updateRoleDescription.update(): " + newDescription + " at " + DateText.now());

            this._roleDescComponent.roleClient
                .update(role.id, roleDto)
                .pipe(
                    catchError(error => {
                    console.log("failed updateRoleDescription.update(): " + newDescription + " at " + DateText.now());
                        return this._roleDescComponent.handleError(error);
                    })
                )
                .subscribe(
                    data => {
                        role.description = newDescription;
                        console.log("done updateRoleDescription.update(): " + newDescription + " at " + DateText.now());
                        if (this._roleDescComponent.onUpdateRole)
                            this._roleDescComponent.onUpdateRole.emit(role.id);
                    });
        };
    }
}

class DateText {
    static now(includeMilliSeconds: boolean = true): string {
        let dateText = new Date().toISOString().replace("T", " ");
        const trimTo = includeMilliSeconds ? "Z" : ".";
        dateText = dateText.substr(0, dateText.indexOf(trimTo));

        return dateText;
    }
}

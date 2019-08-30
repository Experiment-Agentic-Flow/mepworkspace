import { HttpErrorResponse } from "@angular/common/http";
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { DropdownItem } from "../common/components/BaseDropdown";
import { ErrorMessagesComponent } from "../common/components/ErrorMessagesComponent";
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { TextInputLogic } from "../common/components/TextInputLogic";
import { WaitingTextLogic } from "../../../../libs/twine-libraries/src/lib/common/WaitingTextLogic";
import { RoleDto } from "../common/dto/Role";
import { NomenclatureItems, NomenclatureManager } from "../common/localization/NomenclatureManager";
import { RoleServiceClient } from "../common/serviceClients/RoleServiceClient";
import { SnackbarEntryActionType, SnackbarEntryMessageType } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry";
import { SnackbarService } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarService";
import { throwError } from "rxjs";
import { catchError } from "rxjs/operators";
import { Permission } from "./Permission";
import { PermissionGroup } from "./PermissionGroup";
import { Role } from "./Role";
import { RoleHelper, AdminRowColors } from "./RoleHelper";
import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";

// [] is required in selector for the component to be used as table row
@Component({
    selector: "[role-row]",
    templateUrl: "./RoleRowComponent.html",
    styleUrls: [
        "./RoleShared.css",
        "./RoleRowComponent.css"
    ]
})
export class RoleRowComponent implements OnInit {
    static readonly constRouter = "roles";

    @ViewChild(ErrorMessagesComponent, { static: false }) errorMessagesComponent: ErrorMessagesComponent;

    @Input() permissionGroups: PermissionGroup[];
    @Input() role: Role;
    @Input() allRoles: Role[];
    @Input() headerColumnWidth: string;

    @Input() moreMenuItems: DropdownItem[];

    @Output() onNewRole = new EventEmitter<number>();
    // Send number (id) when needed
    @Output() onUpdateRole = new EventEmitter<number>();
    @Output() onChangeRolePermission = new EventEmitter<number>();
    @Output() onMoreMenu = new EventEmitter<string>();

    public consts = roleConsts;
    private _showDetailsBar: boolean;

    nameLogic: TextInputLogic;
    waitingForAddNewRoleToComplete: boolean;
    loadingRoleUserCount: WaitingTextLogic;
    loadedUserCounts: number;

    constructor(
        public readonly helper: RoleHelper,
        private readonly _roleClient: RoleServiceClient,
        private readonly _snackbarService: SnackbarService,
        private readonly _nomenclatureManager: NomenclatureManager) {
        this._showDetailsBar = false;
        this.nameLogic = new TextInputLogic();

        this.nameLogic.validatorBlur = () => this.validateNameBlur();
        this.nameLogic.validatorKey = () => this.validateNameKey();

        this.waitingForAddNewRoleToComplete = false;
        this.loadingRoleUserCount = new WaitingTextLogic("");
        this.loadingRoleUserCount.start();
    }

    ngOnInit() {

        // fallback code
        if (!this.role)
            this.role = new Role();

        this.nameLogic.setInitialValue(this.role.name);

        if (this.role && this.role.isNewRole)
            this._showDetailsBar = true;
    }

    ngOnDestroy() {
        this.loadingRoleUserCount.stop();
    }

    get nomenclatureAssetTypeRole(): string {
        if (this._nomenclatureManager)
            return this._nomenclatureManager.get(NomenclatureItems.AssetTypeRole);

        // fallback for testing
        return "Role";
    }

    get moreMenuItemsToDisplay(): DropdownItem[] {
        const available: DropdownItem[] = [];
        const canDelete = !(this.role.isTwineViewer || this.role.isTwineAdmin || this.role.pendingDelete || this.role.pendingDuplicate);
        const canDuplicate = !(this.role.isNewRole || this.role.pendingDelete || this.role.pendingDuplicate);

        if (canDuplicate) {
            const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
            available.push(duplicateEntry);
        }

        if (canDelete) {
            const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
            available.push(deleteEntry);
        }
        /*
        if (!canDuplicate && !canDelete) {
            let noneEntry = this.moreMenuItems.firstOrDefault(mmi => mmi[0] == MoreKeys.NoneAvailable);
            available.push(noneEntry);
        }
        */
        return available;
    }

    get roleClient(): RoleServiceClient {
        return this._roleClient;
    }

    get isLocked(): boolean {
        return this.role.isLocked;
    }

    get isNewRole(): boolean {
        return this.role.isNewRole;
    }

    get showDetailsBar(): boolean {
        return this._showDetailsBar;
    }

    get nameIsDisabled(): boolean {
        return false;//this.waitingForAddNewRoleToComplete;
    }

    // Confirmed with Kathy - opacity was only meant to be applied to the snackbar and notification bar, it was accidentaly added to the
    // role row description background pane
    //get opacity() {
    //    // DVR: was this opacity part of the spec?  As far as I can see in the Invision screens, the background color should change,
    //    //but not the color of everything.  I will double check with Kathy

    //    //return this.role.isNewRole ? 0.75 : 1;
    //    return 1;
    //}

    /**
     * Validates the role name as if it is in its final state.
     * Any errors are posted to the {@link nameLogic} value.
     * @returns {boolean} If the name if valid, returns TRUE; Otherwise, FALSE.
     */
    validateNameBlur(): boolean {

        if (this.nameLogic.value == undefined || this.nameLogic.value.trim().length === 0) {
            this.nameLogic.errorCode = "FieldDataError_FieldIsRequired";
            return false;
        }

        if (this.nameLogic.dirty && this.nameLogic.value != undefined) {

            const trim = this.nameLogic.value.trim();
            if (this.nameLogic.value != trim)
                this.nameLogic.value = trim;

            // better to check min length on Blur rather than Key
            if (this.nameLogic.value.length < this.consts.minLengths.name) {
                this.nameLogic.errorCode = "FieldDataError_FieldMustBeMoreChars";
                this.nameLogic.errorArgs = { maxLength: this.consts.minLengths.name };
                return false;
            }

            const nameInUse = this.allRoles && this.allRoles.any(r => r.id !== this.role.id && r.name === this.nameLogic.value);
            if (nameInUse) {
                this.nameLogic.errorCode = "FieldDataError_NameAlreadyExists";
                this.nameLogic.errorArgs = { assetType: this.nomenclatureAssetTypeRole };
                return false;
            }
        }

        this.nameLogic.errorCode = "";
        return true;
    }

    /**
     * Validates the partial role name, checking that it meet certain requirements as it is typed.
     * Any errors are posted to the {@link nameLogic} value.
     * @returns {boolean} Always returns true.
     */
    validateNameKey(): boolean {
        if (this.nameLogic.dirty && this.nameLogic.value != undefined) {
            if (this.nameLogic.value.length > this.consts.maxLengths.name) {
                this.nameLogic.errorCode = "FieldDataError_FieldMustBeFewerChars";
                this.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.name };
                return false;
            }
        }

        if (this.nameLogic.dirty && this.nameLogic.value != undefined) {
            if (this.nameLogic.value.length > 0 && ! this.nameLogic.value.isAlphaNumericSpecials2()) {
                this.nameLogic.errorCode = "FieldDataError_FieldMustBeSpecial2";
                return false;
            }
        }

        this.nameLogic.errorCode = "";
        return true;
    }

    applyNameChanges() {

        if (this.nameLogic.hasError) {
            return;
        }

        // ValidateBlur should catch this case, but let make sure an empty string or all blanks never makes it out alive.
        if (this.nameLogic.value != undefined) {
            const trim = this.nameLogic.value.trim();
            if (trim.length == 0)
                return;
        }

        // ignore name changes if we are in the middle of saving to DB
        //if (this.waitingForAddNewRoleToComplete)
        //    return;

        if (this.role.name !== this.nameLogic.value
            && this.nameLogic.value != undefined) {

            if (this.role.isNewRole) {
                if (this.waitingForAddNewRoleToComplete) {
                    const updateRoleName = new UpdateRoleName(this, this.nameLogic.value);
                    this.role.queuedChanges.push(updateRoleName);
                } else {
                    // The role does not yet exist, so this should be an add.
                    const roleDto = new RoleDto();
                    roleDto.name = this.nameLogic.value;
                    this.waitingForAddNewRoleToComplete = true;
                    console.log("Begin adding new role: " + roleDto.name);
                    this._roleClient
                        .add(roleDto)
                        .pipe(catchError(error => this.handleError(error)))
                        .subscribe(
                            (data: RoleDto) => {
                                this.waitingForAddNewRoleToComplete = false;
                                console.log("Done adding new role: " + roleDto.name);

                                const queuedChanges = this.role.queuedChanges;
                                const newRole = new Role(data);
                                this.role.copy(newRole);

                                // in case the user somehow changed the name while we were saving, cancel their change
                                this.nameLogic.value = this.role.name;

                                // save any changes made while we were waiting for the role to be created
                                if (queuedChanges && queuedChanges.length > 0)
                                    queuedChanges.forEach(updator => { setTimeout(updator.update, 1000); });

                                // Let RolesComponent handle undo or you'll have to copy snack bar stuff
                                this.onNewRole.emit(this.role.id);
                            },
                            error => {
                                this.waitingForAddNewRoleToComplete = false;
                                this.showSnackbarError("RoleRowComponent_RoleCreateFailed", [roleDto.name || ""]);
                                const nameTextInputId = "name-" + roleDto.id;
                                const nameTextInput = document.getElementById(nameTextInputId) as HTMLElement;
                                if (nameTextInput)
                                    nameTextInput.focus();
                            });
                }
            } else {
                // Role already exist, so we just need to update.
                const updateRoleName = new UpdateRoleName(this, this.nameLogic.value);
                updateRoleName.update();
            }
        }
    }

    // TODO: Description.
    //applyDescriptionChanges() {

    //    if (this.role.description === this.description)
    //        return;

    //    this._roleClient
    //        .update(this.role.id, { description: this.role.description })
    //        .pipe(catchError(error => this.handleError(error)));
    //}

    onExpandCollapseClick() {
        this._showDetailsBar = !this._showDetailsBar;
    }

    permissionClicked(permissionId: number, event: MouseEvent) {
        if (this.role.pendingDelete)
            return;

        const newState = !this.role.permissionsById.has(permissionId);
        const updateRolePermission = new UpdateRolePermission(this, permissionId, newState, (event.target as HTMLInputElement));

        if (this.isNewRole) {
            console.log("queue updateRolePermission: " + permissionId + " " + newState + " at " + DateText.now());
            this.role.queuedChanges.push(updateRolePermission);
        } else {
            console.log("immediate updateRolePermission: " + permissionId + " " + newState + " at " + DateText.now());
            updateRolePermission.update();
        }
    }

    permissionIsChecked(permission: Permission): boolean {
        return this.role.permissionsById.has(permission.id);
    }

    getPermissionById(id: number): Permission {
        const adminRole = this.allRoles.mustFind(role => role.isTwineAdmin);
        const permission = adminRole.permissions.firstOrDefault(p => p.id === id);

        return permission;
    }

    moreClicked(key: string) {
        // spec says "more" button should be disabled
        // spec changed, now we allow delete
        if (this.role.isNewRole && key != MoreKeys.Delete)
            return;

        if (this.role.isLocked && key == MoreKeys.Delete)
            return;

        this.onMoreMenu.emit(key);
    }

    get headerBgClr() {
        if (this.role.isNewRole || this.helper.isHiliting(this.role))
            return AdminRowColors.hiliteColor;
        if (this.helper.isHovering(this.role))
            return AdminRowColors.hoverColor;
        return 'white';
    }

    tdBgClr(group) {
        if (this.role.isNewRole || this.helper.isHiliting(this.role))
            return AdminRowColors.hiliteColor;
        if (this.helper.isHovering(this.role))
            return AdminRowColors.hoverColor;
        return group ? group.backgroundColor : "inherit";
    }

    // use arrow function to capture 'this' in case this function is as passed to a child component
    errorMessageGetter = (code: string, args: object | string[]) => {
        let message = "";
        if (code) {
            if (this.errorMessagesComponent)
                message = this.errorMessagesComponent.get(code, args);
        }

        return message;
    };

    public handleError(error: HttpErrorResponse) {
        // TODO: Should we create some sort of standard error handler?
        // The rxjs include retry methods if we want to try again.
        this._roleClient.logError(error.message, error);
        // TODO: Report error in snackbar?
        return throwError(`Oops.  Something went wrong. ${error.error.ErrorMessage}`);
    }

    //private showSnackbar(message: string) {//messageId: string, messageArgs: string[]) {
    //    this.snackbarService.show(RoleRowComponent.constRouter, SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
    //}

    showSnackbarError(messageId: string, messageArgs: string[]) {
        this._snackbarService.show(RoleRowComponent.constRouter, SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.None);
    }

}

class UpdateRolePermission {

    public update: () => void;

    constructor(
        private _roleRowComponent: RoleRowComponent,
        private _permissionId: number,
        private _newState: boolean,
        private _checkBox: HTMLInputElement) {

        this.update = () => {

            const role = this._roleRowComponent.role;
            const client = this._roleRowComponent.roleClient;
            const permissionId = this._permissionId;
            const newState = this._newState;

            console.log("begin updateRolePermission.update(): " + permissionId + " " + newState + " at " + DateText.now());

            if (! newState) {
                // Permissions is being removed.

                const rememberPermission = role.permissions.firstOrDefault(p => p.id === permissionId);

                // remove the permission from the map right away
                role.remove(permissionId || 0);

                client
                    .removePermission(role.id, permissionId)
                    .pipe(catchError(error => {
                        console.log("failed updateRolePermission.update(): " + permissionId + " " + newState + " at " + DateText.now());

                        // if the server fails to remove, add the permission back and restore the checkbox
                        role.add(rememberPermission);
                        this._checkBox.checked = true;

                        this._roleRowComponent.showSnackbarError("RoleRowComponent_RoleUpdateFailed", [role.name || ""]);
                        return this._roleRowComponent.handleError(error);
                    }))
                    .subscribe(data => {
                        console.log("done updateRolePermission.update(): " + permissionId + " " + newState + " at " + DateText.now());
                        if (this._roleRowComponent.onChangeRolePermission)
                            this._roleRowComponent.onChangeRolePermission.emit(role.id);
                    });
            }
            else {
                // Permissions is being added.

                // do the add immediately here
                role.add(this._roleRowComponent.getPermissionById(permissionId));

                // now push the add up to the server
                client
                    .addPermission(role.id, permissionId)
                    .pipe(catchError(error => {
                        console.log("failed updateRolePermission.update(): " + permissionId + " " + newState + " at " + DateText.now());

                        // if the server fails to add, remove the added permission and restore the checkbox
                        role.remove(permissionId);
                        this._checkBox.checked = false;
                        this._roleRowComponent.showSnackbarError("RoleRowComponent_RoleUpdateFailed", [role.name || ""]);

                        return this._roleRowComponent.handleError(error);
                    }))
                    .subscribe(data => {
                        console.log("done updateRolePermission.update(): " + permissionId + " " + newState + " at " + DateText.now());
                        if (this._roleRowComponent.onChangeRolePermission)
                            this._roleRowComponent.onChangeRolePermission.emit(role.id);
                    });
            }
        };
    }
}

class UpdateRoleName {

    public update: () => void;

    constructor(
        private _roleRowComponent: RoleRowComponent,
        private _newName: string) {
        //private _input: HTMLInputElement) {

        this.update = () => {
            const role = this._roleRowComponent.role;
            const client = this._roleRowComponent.roleClient;
            const newName = this._newName;
            const roleDto = new RoleDto();
            const oldName = roleDto.name;

            roleDto.name = newName;

            console.log("begin updateRoleName.update(): " + newName + " at " + DateText.now());

            this._roleRowComponent.roleClient
                .update(role.id, roleDto)
                .pipe(
                    catchError(
                    error => {
                        console.log("failed updateRoleName.update(): " + newName + " at " + DateText.now());
                        return this._roleRowComponent.handleError(error);
                    })
                )
                .subscribe(
                data => {
                    role.name = newName;
                    this._roleRowComponent.nameLogic.value = newName;
                    console.log("done updateRoleName.update(): " + newName + " at " + DateText.now());
                    if (this._roleRowComponent.onUpdateRole)
                        this._roleRowComponent.onUpdateRole.emit(role.id);
                },
                error => {
                    this._roleRowComponent.showSnackbarError("RoleRowComponent_RoleUpdateFailed", [oldName || ""]);
                    this._roleRowComponent.nameLogic.setValueDirect(oldName || "");
                }
            );
        };
    }
}

class DateText {
    static now(includeMilliSeconds: boolean = true): string  {
        let dateText = new Date().toISOString().replace("T", " ");
        const trimTo = includeMilliSeconds ? "Z" : ".";
        dateText = dateText.substr(0, dateText.indexOf(trimTo));

        return dateText;
    }
}

export const roleConsts = {
    maxLengths: {
        name: 50,
        description: 150
    },

    minLengths: {
        name: 3
    }
}

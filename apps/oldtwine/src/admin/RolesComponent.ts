import { Component, OnInit, AfterViewChecked } from "@angular/core"
import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarService } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarService"
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry"
import { Role } from "./Role"
import { PermissionGroup } from "./PermissionGroup"
import { Permission } from "./Permission"
import { RoleServiceClient } from "../common/serviceClients/RoleServiceClient"
import { RoleDto } from "../common/dto/Role"
import { DropdownItem } from "../common/components/BaseDropdown"
import { RoleHelper } from "./RoleHelper"
import { BannerService, BannerEntry } from "../common/banner/BannerService";

@Component({
    selector: "admin-roles",
    templateUrl: "./RolesComponent.html",
    styleUrls: [
        "./RoleShared.css",
        "./RolesComponent.css"
    ]
})
export class RolesComponent implements OnInit, AfterViewChecked {

    // Also used as snackbar id
    static readonly constRouter = "roles";

    // Hard-coded widths
    // TODO: someday add autocalc of columnWidths using canvas.measureText technique (http://jsfiddle.net/eNzjZ/34/)
    // Must match w/ server's groupKey
    private static readonly roleWidths = [
        { key: "project", spacerColumnPxWidth: 70 },
        { key: "estimate", spacerColumnPxWidth: 140 },
        { key: "costlibrary", spacerColumnPxWidth: 130 }
    ];

    // All TWINE permissions, in their groups.
    public permissionGroups = new Array<PermissionGroup>();
    // Default or custom roles
    public roles: Role[];
    // For role-row's more
    moreMenuItems: DropdownItem[] = [];
    loadingRoles = false;
    pendingBannerChanges: Role[] = [];
    bannerIsShowing = false;

    // For components that need it
    public totalCols: number;
    public roleHeaderColumnPxWidth: number;
    public permissionColumnPxWidth: number;
    public setFocusOnId: string;

    constructor(
        private readonly _helper: RoleHelper,
        private readonly _client: RoleServiceClient,
        private readonly _bannerService: BannerService,
        private readonly _snackbarService: SnackbarService) {
    }

    ngOnInit() {
        let item = new DropdownItem(LocalizationManager.getElementText("Generic_Duplicate"));
        item.key = MoreKeys.Duplicate;
        this.moreMenuItems.push(item);

        item = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
        item.key = MoreKeys.Delete;
        this.moreMenuItems.push(item);
        //this.moreMenuItems.push([MoreKeys.NoneAvailable, LocalizationManager.getElementText("RolesComponent_NoOptions")]);

        // Call API to get roles and their perms. TWINE will set them up in Auth svc, but with keys instead of translations.
        // Auth API client needs to get translations by keys
        this.loadingRoles = true;
        this._client.get().subscribe(
            data => {
                this.loadingRoles = false;
                this.initRoles(data);
            },
            error => {
                this.loadingRoles = false;
                this._client.logError("Error getting roles", error);
            }
        );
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

    get gridContainerHeight(): string {
        return window.innerHeight - 440 + "px";
    }

    get gridContainerWidth(): string {
        return Math.min(window.innerWidth - 270, 1244) + "px";
    }

    get roleHeaderColumnWidth(): string {
        return this.roleHeaderColumnPxWidth + "px";
    }

    get permissionColumnWidth(): string {
        return this.permissionColumnPxWidth + "px";
    }

    get roleClient(): RoleServiceClient {
        return this._client;
    }

    addRole() {
        let hasNew = this.roles.any(r => r.isNewRole)
        let role = new Role();
        if (!hasNew) {
            // userCount is undefined to begin with (by design), but it is a safe assumption for a new role that is has 0 users
            role.userCount = 0;

            this.roles.push(role);
        }

        this.scrollToBottom();

        // We cannot set focus yet, because the new RoleRowComponent will not get created until Angular processes
        // changes to the this.roles array.  So this will be handled after that has happened
        this.setFocusOnId = "name-" + role.id;
    }

    roleAdded(id: number) {
        const role = this.roles.mustFind(r => r.id == id);
        // Treat add as duplicate; no undo since it's non-destructive
        this.showSnackbar("RolesComponent_RoleAdded", [], SnackbarEntryActionType.None, undefined);
    }

    roleUpdated(id: number) {
        this.showSnackbar("RolesComponent_RoleUpdated", [], SnackbarEntryActionType.None, undefined);
    }

    roleDescUpdated(id: number) {
        const role = this.roles.firstOrDefault(r => r.id == id);
        // TODO: remove this temp code!
        if (role && role.description == "!!!DeleteMe!!!")
            this.deleteRole(role);
        //this.showSnackbar("RolesComponent_RoleUpdated", [], SnackbarEntryActionType.None, undefined);
    }

    rolePermissionChanged(id: number) {
        console.log("rolePermissionChanged got kicked with id: " + id);
        console.log("rolePermissionChanged pendingBannerChanges: " + JSON.stringify(this.pendingBannerChanges.map(r => r.name)));

        if (this.pendingBannerChanges.firstOrDefault(r => r.id == id)) {
            console.log("rolePermissionChanged has nothing to do");
        }
        else {
            let role = this.roles.firstOrDefault(r => r.id == id);
            console.log("rolePermissionChanged added role: " + role.name);
            this.pendingBannerChanges.push(role);
            let anyNonZeroUserRoles = this.pendingBannerChanges.any(r => r.userCount != 0);
            if (anyNonZeroUserRoles && !this.bannerIsShowing) {
                this._bannerService.show(this, this.onBannerClicked);
                this.bannerIsShowing = true;
            }
        }
    }

    private onBannerClicked(entry: BannerEntry) {
        let self = entry.caller as RolesComponent;
        let clickedYes = entry.notified;
        let numberOfRolesToNotify = self.pendingBannerChanges.length;

        console.log("rolePermissionChanged pendingBannerChanges: " + JSON.stringify(self.pendingBannerChanges.map(r => r.name)));
        self.pendingBannerChanges = [];
        console.log("rolePermissionChanged pendingBannerChanges: " + JSON.stringify(self.pendingBannerChanges.map(r => r.name)));
        self.bannerIsShowing = false;
        if (entry.notified) {
            // TODO: sent notification to server
            let message = `The affected users will get notifications about changes to ${numberOfRolesToNotify} roles`;
            self._snackbarService.show(RolesComponent.constRouter, SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
        }
    }

    private initRoles(data: RoleDto[]) {
        this.totalCols = 1;
        this.roleHeaderColumnPxWidth = 270;
        this.permissionColumnPxWidth = 40;

        this.roles = data
            .map(dto => new Role(dto))
            .sort((a, b) => {
                if (!a.isLocked && b.isLocked) return 1;
                if (a.isLocked && !b.isLocked) return -1;
                if (a.name > b.name) return 1;
                if (a.name < b.name) return -1;
                return 0;
            });

        // API returns at least 1 role, and the 1st one is TWINE Admin w/ all perms
        let group: PermissionGroup;

        const adminRole = this.roles.mustFind(role => role.isTwineAdmin);

        adminRole.permissions.forEach(p => {

            let group = this.permissionGroups.firstOrDefault(g => g.name === p.group);
            if (group == null) {
                const roleWidth = RolesComponent.roleWidths.mustFind(w => w.key === p.resource);
                group = new PermissionGroup(p.group, p.groupOrder, roleWidth.spacerColumnPxWidth);
                this.permissionGroups.push(group);
                this.totalCols++; // spacer column
            }

            group.addPermission(p.id, p.name, p.description, p.groupPermissionOrder, this.permissionColumnPxWidth);
            this.totalCols++;
        });

        // Sort groups and their perms by order
        this.permissionGroups.forEach(g => g.sortPermissions());
        this.permissionGroups.sort((a, b) => a.groupOrder - b.groupOrder);

        if (this.permissionGroups.length) {
            let permissionLast = this.permissionGroups[this.permissionGroups.length - 1];
            permissionLast.showMoreMenuInSpacer = true;
        }

        // Look up the number of users for each role.
        this.roles.forEach(r => {
            this._client.getUserCount(r.id).subscribe(
                count => r.userCount = count,
                error => this._client.logError(`Error getting user count for role: ${r.name}`, error)
            );
        });
    }

    moreClicked(key: string, role: Role) {
        switch (key) {
            case MoreKeys.Duplicate:
                this.duplicateRole(role);
                break;
            case MoreKeys.Delete:
                this.deleteRole(role);
                break;
            /*
            case MoreKeys.NoneAvailable:
                // do nothing
                break;
            */
        }
    }

    duplicateRole(role: Role) {
        // Do nothing for new role (before name entered)
        if (role.isNewRole)
            return;

        if (role.isDeleted)
            return;

        // prevent duplicating while a duplicate already in progress
        if (role.pendingDuplicate || role.pendingDelete) {
            console.log("skipped duplicating role: " + role.name);
            return;
        }

        console.log("begin duplicating role: " + role.name);
        role.pendingDuplicate = true;
        this._client.duplicate(role.id).subscribe(
            (data: RoleDto) => {
                console.log("success duplicating: " + role.name);
                role.pendingDuplicate = false;
                let newRole = new Role(data);
                newRole.userCount = 0;
                this.roles.push(newRole);
                this.showSnackbar("RolesComponent_RoleDuplicated", [], SnackbarEntryActionType.None, undefined);
                this.setFocusOnId = "name-" + newRole.id;
            },
            error => {
                role.pendingDuplicate = false;
                this._client.logError(`Error duplicating role: ${role.name}`, error);
                this.showSnackbarError("RolesComponent_RoleDuplicateFailed", [role.name], SnackbarEntryActionType.Retry, (data) => this.duplicateRole(data), role);
            }
        );
    }

    private scrollToBottom() {
        // Scroll to div's bottom
        const elem = document.getElementById("divTable") as HTMLElement;
        elem.scrollTop = elem.scrollHeight;
    }

    roleForCannotDeleteModal: Role | undefined;

    deleteRole(role: Role) {
        // prevent deleting while a delete already in progress
        if (role.pendingDelete) {
            console.log("skipped deleting role: " + role.name);
            return;
        }

        // disallow if role is not 0 and also not undefined
        if (role.userCount !== 0) {
            this.roleForCannotDeleteModal = role;
            $(this._keyCantRemoveModal).show();
            return;
        }

        // go ahead an allow user to delete this if they have not given it a name
        if (role.isNewRole) {
            this.roles.remove(role);
            return;
        }

        // No confirmation for delete
        if (role.id) {
            role.pendingDelete = true;
            console.log("Begin deleting role: " + role.name);
            // Queueing deleted role isn't a good solution since it's not persistent, plus other users may see deleted.
            // So hard delete and then add back upon undo.
            this._client.delete(role.id)
                .subscribe(
                    () => {
                        console.log("success deleting role: " + role.name);
                        role.isDeleted = true;
                        role.pendingDelete = false;

                        this.roles.remove(role);
                        // Notice role is used
                        this.showSnackbar("RolesComponent_RoleDeleted", [role.name], SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, role: role });
                    },
                    error => {
                        role.pendingDelete = false;
                        this._client.logError(`Error deleting role ${role.name}`, error);
                        this.showSnackbarError("RolesComponent_RoleDeleteFailed", [role.name], SnackbarEntryActionType.None);
                    }
                );
        }
        else {
            // Cancel new role
            this.roles.remove(role);
        }
    }

    cancelDelete() {
        $(this._keyCantRemoveModal).hide();
        this.roleForCannotDeleteModal = undefined;
    }

    // Snackbar stuff
    public showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
        this._snackbarService.show(RolesComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => this.onSnackbarUndo(data), data);
    }

    public showSnackbarError(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, action: ((data) => void) | undefined = undefined, data: any = undefined) {
        this._snackbarService.show(RolesComponent.constRouter, SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => { if (action) action(data); }, data);
    }

    private onSnackbarUndo(data: any) {
        switch (data.action) {
            case MoreKeys.Delete:
                const role = (data.role as Role);
                const roleDto = role.toDto();
                roleDto.id = 0;
                this._client.add(roleDto).subscribe(
                    data => {
                        // add back role
                        role.isDeleted = false;
                        role.id = data.id || 0;
                        this.roles.push(role);

                        // and its permissions because API won't do it
                        if (role.permissions && !roleDto.permissions) {
                            role.permissions.forEach(perm => {
                                this.roleClient.addPermission(role.id, perm.id).subscribe(
                                    () => { },
                                    error=>this._client.logError(`Error adding back permission ${perm.id} to role ${role.id}`, error)
                                );
                            });
                        }
                    },
                    error => {
                        this._client.logError(`Error restoring role ${role.name}`, error);
                    }
                );
                break;
        }
    }

    onFocusOut(event) {
        this._helper.hilitingRole = undefined;
    }

    onMouseEnter(role: Role) {
        this._helper.hoveringRole = role;
    }

    onMouseLeave(role: Role) {
        this._helper.hoveringRole = undefined;
    }

    private readonly _keyCantRemoveModal = "#cantRemoveModal";
}

/*
class DuplicateRole {

    public update: () => void;
    //private _role: Role;
    constructor(
        private _rolesComponent: RolesComponent,
        private _role: Role) {
        let permissions: Permission[] = [];

        // make a deep copy of the role
        //this._role = new Role();
        //Object.assign(this._role, roleIn);
        //this._role.permissions.forEach(p => permissions.push(new Permission(p)));
        //this._role.permissions = permissions;

        this.update = () => {
            let role = this._role;
            let rolesComponent = this._rolesComponent;
            let client = this._rolesComponent.roleClient;

            client.duplicate(role.id).subscribe(
                (data: RoleDto) => {
                    console.log("success duplicating: " + role.name);
                    role.pendingDuplicate = false;
                    let newRole = new Role(data);
                    newRole.userCount = 0;
                    rolesComponent.roles.push(newRole);
                    rolesComponent.showSnackbar("RolesComponent_RoleDuplicated", [role.name], SnackbarEntryActionType.Undo, { action: MoreKeys.Duplicate, roleId: data.id });
                    rolesComponent.scrollToBottom();
                },
                error => {
                    role.pendingDuplicate = false;
                    client.logError(`Error duplicating role: ${role.name}`, error);
                    rolesComponent.showSnackbarError("RolesComponent_RoleDuplicateFailed", [role.name], SnackbarEntryActionType.Retry, this.update, {});
                });
        }
    }
}
*/


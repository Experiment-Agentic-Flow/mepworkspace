import { Component, EventEmitter, OnInit, Inject } from "@angular/core";
import { DOCUMENT } from "@angular/common";
import { forkJoin, Observable } from "rxjs"
import { UserServiceClient } from "../common/serviceClients/UserServiceClient";
import { UserDto } from "../common/dto/User";
import { LicenseServiceClient } from "./serviceClients/LicenseServiceClient";
import { LocalizationManager } from "../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
import { Role } from "./Role";
import { RoleDto } from "../common/dto/Role";
import { User } from "./User";
import { DivisionDto } from "../common/dto/Division"
import { DivisionUsersDto } from "../common/dto/DivisionUsers"
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";
import { SnackbarService } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarService"
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from "../../../../libs/twine-libraries/src/lib/common/snackbar/SnackbarEntry"
import { FilterSource } from "../../../../libs/twine-libraries/src/lib/common/filters/filter-source"
import { WaitingTextLogic } from "../../../../libs/twine-libraries/src/lib/common/WaitingTextLogic";
import { DivisionServiceClient } from "../common/serviceClients/DivisionServiceClient";
import { RoleServiceClient } from "../common/serviceClients/RoleServiceClient";
import "../common/extensions/ObjectExtensions";
import { DateTimeFormats } from "../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats";
import { SortingColumnHeadersLogic } from "../common/components/SortingColumnHeaderComponent";
// Users component
@Component({
    selector: "admin-users",
    templateUrl: "./UsersComponent.html",
    styleUrls: [
        "./UsersComponent.css"
    ]
})
export class UsersComponent implements OnInit {

    static readonly constRouter = "users";
    // Variable to navigate Account Management Portal UI
    static readonly ampLocation = "https://ecom-stg.trimblepaas.com/account";

    email: string;
    showFilter = false;
    showFilterChange = new EventEmitter();
    filterIcon: string = "common:filtericon";
    activeUsers: User[];
    roles: Role[];
    divisions: DivisionDto[];
    divisionUsers: DivisionUsersDto[];
    filterColumns: string[] = ["Role", "Division"];
    filterSource: FilterSource[];
    // Needed now that we can't add user?
    availableCount: any;
    sortColumn: string;
    sortMode: boolean;
    selectedRow: User;
    selectedRowId: any;
    isRowHighlighted: boolean = false;
    showRowStyle: boolean = false;
    filterSourceComp: any[];
    loadingRolesAndDivision: WaitingTextLogic;
    loadingFailedStatus: string;
    columnHeadersLogic: SortingColumnHeadersLogic<User>;

    constructor(private readonly _userClient: UserServiceClient,
        private readonly _licenseClient: LicenseServiceClient,
        private readonly _roleClient: RoleServiceClient,
        private readonly _divisionClient: DivisionServiceClient,
        private readonly _snackbarService: SnackbarService,
        public readonly dateTimeFormats: DateTimeFormats,
        @Inject(DOCUMENT) readonly window: Window) {

        let fieldNameDateAdded = User.nameof("dateAdded");

        this.sortColumn = fieldNameDateAdded;
        this.sortMode = false;

        this.columnHeadersLogic = new SortingColumnHeadersLogic<User>();
        this.columnHeadersLogic.addSort(fieldNameDateAdded);
    }

    fieldNames = {
        userName: User.nameof("userName"),
        email: User.nameof("email"),
        dateAdded: User.nameof("dateAdded"),
        roleName: User.nameof("role") + '.' + Role.nameof("name"),
        divisionName: User.nameof("division") + '.' + DivisionDto.nameof("name"),
    }

    loadingData = false;

    //ngOnDestroy() {
    //    this.loadingRolesAndDivision.stop();
    //}

    ngOnInit(): void {
        this.loadingRolesAndDivision = new WaitingTextLogic(LocalizationManager.getElementText("UsersComponent_WaitLoadingText"));
        this.loadingFailedStatus = LocalizationManager.getElementText("UsersComponent_ErrorLoadingText");

        this.filterSourceComp = new Array<any>();
        //Get License available count
        this._licenseClient
            .getAvailableCount()
            .subscribe(
                data => {
                    this.availableCount = data;
                    console.log("availableCount: " + this.availableCount);
                },
                error => {
                    this._licenseClient.logError("Error get availabe count for license of account ", error);
                }
            );

        this.loadingData = true;
        // Load data in sync
        forkJoin(
            this._userClient.get(),
            this._roleClient.get(),
            this._divisionClient.get()
        ).subscribe(
            results => {
                const users = results[0] as UserDto[];
                const roles = results[1] as RoleDto[];
                const divisions = results[2] as DivisionDto[];

                this.loadingData = false;
                console.log(`Got ${roles.length} roles and ${divisions.length} divisions`);

                this.divisions = divisions;

                // Uncomment this to show if role ids are different
                /*let role = roles.firstOrDefault(r => r.nameKey == RoleDto.nameKeys.twineAdmin);
                if (role)
                    console.log(`twineAdmin: ${role.id}`);
                role = roles.firstOrDefault(r => r.nameKey == RoleDto.nameKeys.twineViewer);
                if (role)
                    console.log(`twineViewer: ${role.id}`);*/

                this.roles = roles.map(r => new Role(r));
                this.roles.sort((a, b) => a.name.localeCompare(b.name));

                this.divisions = this.divisions.sort((a, b) => {
                    // Divisions should always have a name, but just in case...
                    if (!a.name)
                        return -1;
                    if (!b.name)
                        return 1;

                    return a.name.localeCompare(b.name);
                });

                const data1 = new FilterSource();
                data1.source = this.roles;
                data1.displayName = LocalizationManager.getElementText("UsersComponent_Filter_Assigned_Role");
                // User.role
                data1.columnName = "role";
                data1.filterFunc = UsersComponent.filter;

                const data2 = new FilterSource();
                data2.source = this.divisions;
                data2.displayName = LocalizationManager.getElementText("UsersComponent_Filter_Division_Group");
                // User.division
                data2.columnName = "division";
                data2.filterFunc = UsersComponent.filter;

                this.filterSource = [data1, data2];

                this.usersLoaded(users);
            },
            error => {
                this.loadingData = false;
                this._roleClient.logError("Error getting users, roles, and divisions", error);
            }
        );
    }

    static filter(item: any, columnName: string, filterColumnValues: any[]): boolean {
        if (item[columnName]) {
            // User has role/division w/ id
            if (item[columnName]["id"]) {
                return filterColumnValues.includes(item[columnName]["id"].toString());
            }
            else {
                return filterColumnValues.includes(item[columnName].toString());
            }
        }
        else {
            return false;
        }
    }

    private roleLoadComplete(user: User, error: any | undefined = undefined) {
        user.roleIsLoading = false;
        if (error) {
            this._userClient.logError(`Error getting user '${user.userName}' role`, error);
            user.roleLoadedStatus = this.loadingFailedStatus;
        } else {
            console.log(`Got Role ${user.role.name} for user ${user.userName}`);
            user.roleLoadedStatus = ""; // this.loadingSucceededStatus; no need for anything here, comboboxes will be set to a default
        }

        if (this.activeUsers.every(u => u.divisionIsLoading === false && u.roleIsLoading === false))
            this.loadingRolesAndDivision.stop();
    }

    private divisionLoadComplete(user: User, error: any | undefined = undefined) {
        user.divisionIsLoading = false;
        if (error) {
            this._userClient.logError(`Error getting user '${user.userName}' division`, error);
            user.divisionLoadedStatus = this.loadingFailedStatus;
       } else {
            console.log(`Got division ${user.division.name} for user ${user.userName}`);
            user.divisionLoadedStatus = ""; // this.loadingSucceededStatus; no need for anything here, comboboxes will be set to a default
        }

        if (this.activeUsers.every(u => u.divisionIsLoading === false && u.roleIsLoading === false))
            this.loadingRolesAndDivision.stop();
    }

    private divisionLoadStarting (user: User) {
        console.log(`Try to get division for user ${user.userName}`);
        user.divisionIsLoading = true;
    }

    private roleLoadStarting (user: User) {
        console.log(`Try to get role for user ${user.userName}`);
        user.roleIsLoading = true;
    }

    private usersLoaded(users: UserDto[]) {

        this.activeUsers = users.map(u => new User(u));
        this.isRowHighlighted = false;

        this.columnHeadersLogic.rows = this.activeUsers;

        this.loadingRolesAndDivision.start();

        this.activeUsers.forEach(au => {
            this.divisionLoadStarting(au);
            this._userClient.getDivision(au.uuid).subscribe(
                data => {
                    au.division = data;
                    this.divisionLoadComplete(au);
                },
                error => {
                    this.divisionLoadComplete(au, error);
                }
            );

            this.roleLoadStarting(au);
            this._userClient.getRole(au.uuid).subscribe(
                data => {
                    au.role = data;
                    this.roleLoadComplete(au);
                },
                error => {
                    this.roleLoadComplete(au, error);
                }
            );
        });
    }

    // Update the search result in the list
    updateSearchResult(resultUsers: any) {
        this.activeUsers = resultUsers;
    }

    columnsHeaderWidth = {
        name: "220px",
        email: "300px",
        role: "180px",
        division: "220px",
        dateAdded: "220px",
    }

    toggleFilter() {
        this.showFilter = !this.showFilter;
        this.showFilterChange.emit(this.showFilter);
    }

    onMouseOver() {
        this.filterIcon = "common:filterhover";
    }

    onMouseLeave() {
        this.filterIcon = "common:filtericon";
    }

    get showIcon() {
        return this.filterIcon;
    }

    onNavigate() { window.open(UsersComponent.ampLocation, "_blank"); }

    sortedBy(id: number) {
        //if you want to know when a sort was changed
    }

    sortUsersRegister(key, order) {
        var keys = key.split("|");
        this.sortColumn = key;
        if ((this.sortMode && order === "asc") || (!this.sortMode && order === "desc")) {
            this.sortMode = !this.sortMode
        } else {
            if (order === "asc")
                this.sortMode = true;
            else
                this.sortMode = false;
        }
        if (keys.length > 1) {
            this.sortUsers(p => p[keys[0]][keys[1]], this.sortMode);
        } else {
            this.sortUsers(p => p[key], this.sortMode);
        }
    }

    sortUsers<T>(prop: (c: User) => T, order: true | false): void {
        this.activeUsers.sort((a, b) => {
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
            this.activeUsers.reverse();
        }
    }

    getUserRole(user: User): void {
        this._userClient.getRole(Object.throwIfUndefined(user.uuid))
            .subscribe(
                data => {
                    //console.log(`${user.email} role: ${data.id}, ${data.name}`);
                    if (this.roles.any(r => r.id === data.id)) {
                        user.role = data;
                    } else {
                        //console.log(`Missing '${data.name}' for ${user.email}`)
                        console.log(`Missing '${data.name}'`);
                    }
                },
                error => this._userClient.logError(`An error occured while getting role for ${user.userName}.`, error)
            );
    }

    onChangeRole(selectedRole: Role, user: User, previousRoleId: number) {
        this.selectedRow = user;
        this.isRowHighlighted = true;
        this.showRowStyle = true;
        if (selectedRole !== null) {
            const value: number | undefined = selectedRole.id;
            if (value != undefined) {
                user.role = selectedRole;
            }
        }

        if (selectedRole == undefined)
            return;

        this._userClient
            .updateRole(user.uuid, selectedRole.id)
            .subscribe(
                data => {
                    user.role = selectedRole;
                    if (previousRoleId != selectedRole.id)
                        this.showSnackbar("UsersComponent_RoleUpdated", [user.userName], { action: UcMoreKeys.Update, selectedRoleId: selectedRole.id });
                },
                error => {
                    if (error.error && error.error.ErrorCode == RoleDto.errors.cantChangeLastTwineAdmin) {
                        // TODO: Right way to display the right message
                        //alert(error.error.ErrorMessage);
                        this.userForCannotToReassignLastAdmin = user;
                        $(this._keyCannotReassignLastTwineAdmin).show();
                        // put the old role back
                        const previousRole = this.roles.firstOrDefault(r => r.id == previousRoleId);
                        if (previousRole)
                            user.role = previousRole;
                    }
                    else {
                        this._userClient.logError(`An error occured while updating role for ${user.userName}.`, error);
                        this.showSnackbarError("UsersComponent_AssignRoleFailed", [user.userName, selectedRole.name], SnackbarEntryActionType.None);
                    }
                });

    }

    rowClick(row: User) {
        this.selectedRow = row;
        this.showRowStyle = true;
    }

    tabFocus(comboboxId: string, row: User) {
        this.selectedRow = row;
        this.showRowStyle = true;
    }

    onChangeDivision(selectedDivision: DivisionDto, user: User, userOldDivisionId: number) {
        this.selectedRow = user;
        this.isRowHighlighted = true;
        this.showRowStyle = true;

        // Can be -1 for blank division
        const divisionId = Object.throwIfUndefined(selectedDivision.id);
        if (divisionId != user.division.id) {
            this._userClient.updateDivision(user.uuid, divisionId).subscribe(
                () => {
                    user.division = selectedDivision;
                    if (userOldDivisionId != selectedDivision.id)
                        this.showSnackbar("UsersComponent_DivisionUpdated", [user.userName], { action: UcMoreKeys.Update, selectedDivisionId: selectedDivision.id });
                },
                error => {
                    this._userClient.logError(`An error occured while updating division for ${user.userName}.`, error);
                    this.showSnackbarError("UsersComponent_AssignDivisionFailed", [user.userName, selectedDivision.name || "" ], SnackbarEntryActionType.None);
                });
        }
    }

    // Snackbar stuff
    private showSnackbar(messageId: string, messageArgs: string[], data: any) {
        this._snackbarService.show(UsersComponent.constRouter, SnackbarEntryMessageType.Success, LocalizationManager.getElementText(messageId, messageArgs), SnackbarEntryActionType.None,
            data, data => this.onSnackbar(data, this.roles[0], this.selectedRow));
    }

    private showSnackbarError(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, action: (((data) => void) | undefined) = undefined, data: any = undefined) {
        this._snackbarService.show(UsersComponent.constRouter, SnackbarEntryMessageType.Error, LocalizationManager.getElementText(messageId, messageArgs), actionType, data => { if (action) action(data); }, data);
    }

    private onSnackbar(data: any, selectedRole: Role, user: User) {
        switch (data.action) {
            case UcMoreKeys.Update:
                const role = (data.role as Role);
                this._userClient.updateRole(user.uuid, selectedRole.id)
                    .subscribe(
                        data => {
                            user.role = selectedRole;
                        },
                        error => this._userClient.logError(`An error occured while updating role for ${user.userName}.`, error));
                break;
        }
    }

    onFocusOutGrid(event) {
        this.showRowStyle = false;
    }

    get gridContainerHeight(): string {
        return window.document.body.clientHeight - 240 + "px";
    }

    private readonly _keyCannotReassignLastTwineAdmin = "#cannotReassignLastTwineAdmin";

    userForCannotToReassignLastAdmin: User | undefined;

    cancelReassignLastAdmin() {
        $(this._keyCannotReassignLastTwineAdmin).hide();
        this.userForCannotToReassignLastAdmin = undefined;
    }
}

enum UcMoreKeys{
    Update = "update"
}
import { ConnectHelper } from "../../common/utilities/ConnectHelper"
import { Injectable } from "@angular/core";
import { UserServiceClient } from "../../common/serviceClients/UserServiceClient";
import { UserDto } from "../../common/dto/User";
import { DivisionDto } from "../../common/dto/Division";
import { RoleDto } from "../../common/dto/Role";

import "../../common/extensions/ObjectExtensions";

// Helper to hold current user info and available server systems
// It doesn't depend on global var twineUser which causes problem for unit tests
@Injectable({ providedIn: "root" })
export class UserSystems {

    constructor(
        userServiceClient: UserServiceClient) {

        // Initialize to empty to avoid errors.  Probably a better way to do this.
        // TODO: Figure out how to wait on current user to be loaded before application starts up.
        this.user = new UserDto();
        this.user.firstName = "";
        this.user.lastName = "";
        this.user.email = "";
        this.user.uuid = "";
        this.user.userName = "";

        this.role = new RoleDto();
        this.role.name = "None";

        this.division = new DivisionDto();
        this.division.name = "None";

        userServiceClient.getMe().subscribe(
            // TODO: FIX! // If the user returned is null, just stick with the current.  
            // Just temporary until auth is hooked up to TID staging.
            user => this.user = user || this.user, 
            error => console.log(error));

        userServiceClient.getMyRole().subscribe(
            role => this.role = role || this.role,
            error => console.log(error));

        userServiceClient.getMyDivision().subscribe(
            division => this.division = division || this.division,
            error => console.log(error));
    }

    user: UserDto;
    division: DivisionDto;
    role: RoleDto;

    // TODO: This is weird.  Not sure what it was for but don't have time to change.
    get person(): UserDto {
        return this.user;
    }

    // TODO: Phase these out in favor of the objects above.
    get name(): string { return Object.throwIfUndefined(this.user.userName); }

    get email(): string { return Object.throwIfUndefined(this.user.email); }

    get userId(): string { return Object.throwIfUndefined(this.user.uuid); }

    get roleName(): string { return Object.throwIfUndefined(this.role.name); }

    get divisionName(): string { return Object.throwIfUndefined(this.division.name); }

    get firstLetter(): string { return this.name.charAt(0); }
}

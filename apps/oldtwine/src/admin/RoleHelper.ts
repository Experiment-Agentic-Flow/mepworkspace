import { Injectable } from "@angular/core"
import { Role } from "./Role"

export enum AdminRowColors {
    hiliteColor = "#CFE1EE",
    hoverColor = "#F5F5F5"
}

@Injectable({ providedIn: "root" })
export class RoleHelper {
    // Hilite means the row's inputs are clicked or focused
    hilitingRole: Role | undefined;
    hoveringRole: Role | undefined;

    rowHilited(role: Role) {
        if (!role.isLocked)
            this.hilitingRole = role;
    }

    isHiliting(role: Role) {
        return role == this.hilitingRole;
    }

    isHovering(role: Role) {
        return role == this.hoveringRole;
    }
}

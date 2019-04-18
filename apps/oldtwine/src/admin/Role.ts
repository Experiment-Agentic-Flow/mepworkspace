import { Permission } from "./Permission";
import { RoleDto } from "../common/dto/Role";

import "../common/extensions/ObjectExtensions";

interface RolePartUpdator {
    update: () => void;
}

// perhaps this will be replaced by a RoleDto?
export class Role {
    static nameof = (name: keyof Role) => name;

    id: number;   // From Auth svc
    name: string;
    nameKey: string;
    description: string;
    userCount: number | undefined; // do not initialize to zero, so we know when server actually has a real count
    roleHeaderColumnWidth: string;
    accountId: string;

    permissions: Permission[] = [];
    permissionsById: Map<number, Permission> = new Map<number, Permission>();
    queuedChanges: RolePartUpdator[] = [];
    pendingDelete: boolean;
    pendingDuplicate: boolean;
    isDeleted: boolean;

    constructor(source?: RoleDto) {
        this.copy(source);
        this.pendingDelete = false;
        this.pendingDuplicate = false;
        this.isDeleted = false;
    }

    copy(source?: RoleDto) {
        if (source) {
            const permissionDtos = source.permissions;
            // Because we are going to do the Object.assign, set this to an empty
            // arrary which will end up being assigned to this.permissions.
            source.permissions = [];
            Object.assign(this, source);
            if (permissionDtos) {
                // Convert the dtos to view models.
                permissionDtos.forEach(p => this.permissions.push(new Permission(p)));
                // Create a dictionary to find the permissions by Id.
                this.permissions.forEach(p => this.permissionsById.set(p.id, p));
            }
        }
    }

    get isTwineAdmin(): boolean {
        return this.nameKey === RoleDto.nameKeys.twineAdmin;
    }

    get isTwineViewer(): boolean {
        return this.nameKey === RoleDto.nameKeys.twineViewer;
    }

    get isLocked(): boolean {
        return this.isTwineAdmin || this.isTwineViewer;
    }

    get isNewRole(): boolean {
        return this.id === undefined;
    }

    get userCountIsLoaded(): boolean {
        return this.userCount != undefined;
    }

    get userCountDisplay(): string {
        // TODO: maybe make an animated spinner?  For now this will do
        if (this.userCount == undefined)
            return "..."; // still waiting for server to return with real counts

        return this.userCount.toString();
    }

    get icon() {
        switch (this.nameKey) {
            case RoleDto.nameKeys.twineAdmin:
                return "common:users";
            case RoleDto.nameKeys.projectOwner:
                return "role:project-owner";
            case RoleDto.nameKeys.editor:
                return "role:editor";
            case RoleDto.nameKeys.twineViewer:
                return "role:viewer";
            case RoleDto.nameKeys.costLibraryAdmin:
                return "role:cost-library";
            default:
                return "role:user-defined";
        }
    }

    add(permission: Permission) {

        if (this.permissionsById.has(permission.id))
            return;

        this.permissions.push(permission);
        this.permissionsById.set(permission.id, permission);
    }

    remove(permissionId: number) {

        this.permissions.findAndRemove(p => p.id === permissionId);
        this.permissionsById.delete(permissionId);
    }

    toDto(): RoleDto {
        const dto = new RoleDto();
        dto.accountId = this.accountId;
        dto.description = this.description;
        dto.id = this.id;
        dto.name = this.name;
        dto.nameKey = this.nameKey;

        return dto;
    }
}

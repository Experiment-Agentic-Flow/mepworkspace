import { Permission } from "./Permission";

export class PermissionGroup {
    public name: string;
    public groupOrder: number;
    public permissions: Permission[];
    public columnPxWidth: number;
    public spacerColumnPxWidth: number;
    public showMoreMenuInSpacer: boolean;
    readonly backgroundColor: string;

    constructor(name: string, groupOrder: number, spacerColumnPxWidth: number) {
        this.name = name;
        this.groupOrder = groupOrder;
        this.columnPxWidth = spacerColumnPxWidth;
        this.backgroundColor = (groupOrder % 2) ? "#F9F9FB" : "white";
        this.spacerColumnPxWidth = spacerColumnPxWidth;
        this.showMoreMenuInSpacer = false;
        this.permissions = new Array<Permission>();
    }

    get columnWidth(): string {
        return this.columnPxWidth + "px";
    }

    get spacerColumnWidth(): string {
        return this.spacerColumnPxWidth + "px";
    }

    addPermission(id: number, name: string, description: string, order: number, columnPxWidth: number) {
        const perm = new Permission();
        perm.id = id;
        perm.name = name;
        perm.description = description;
        perm.groupOrder = order;
        perm.columnPxWidth = columnPxWidth;
        this.permissions.push(perm);
        this.columnPxWidth = this.spacerColumnPxWidth;
        this.permissions.forEach(p => this.columnPxWidth += p.columnPxWidth);
    }

     sortPermissions() {
        this.permissions.sort((a, b) => a.groupOrder - b.groupOrder);
    }
}

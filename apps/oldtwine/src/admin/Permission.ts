import { PermissionDto } from "../common/dto/Permission";

export class Permission {

    constructor(source?: PermissionDto) {

        if (source)
            Object.assign(this, source);
    }

    id: number; // From Authorization service
    // Auth svc will do I18N
    name: string;
    description: string;
    group: string;
    groupOrder: number;
    groupPermissionOrder: number;
    resource: string;
    columnPxWidth: number;

    getColumnPxWidth(): string {
        return this.columnPxWidth + "px";
    }
}

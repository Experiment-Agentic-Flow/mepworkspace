export class CostCenterDto {

    static typeId: string = "EBAF7931-A820-4EAD-8197-51DDFB2C4D76";

    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    //connectId?: string;
    name?: string;
    // this field is not currently in the server domain models, but will likely be automatically generated.  Don't worry about it for now.
    code?: string;
}

export interface CreateCustomItemModel
{
    estimateId: string;
    itemName: string;
    configureMaterialId: string;
    materialJointId: string;
    laborHours: number;
    unitPrice: number;
    size: string;
    shortDescription: string;
}
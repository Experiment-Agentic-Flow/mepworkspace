// export interface CreateCustomItemModel
// {
//     estimateId: string;
//     itemName: string;
//     configureMaterialId: string;
//     materialJointId: string;
//     laborHours: number;
//     unitPrice: number;
//     size: string;
//     shortDescription: string;
// }


export interface CreateCustomItemModel
{
    estimateId: string;
    picklistId: string;
    itemName: string;
    laborHours: number;
    unitPrice: number;
    size: string;
    shortDescription: string;
    material: string;
    joint: string;
    product: string;
    manufacturer: string;

}

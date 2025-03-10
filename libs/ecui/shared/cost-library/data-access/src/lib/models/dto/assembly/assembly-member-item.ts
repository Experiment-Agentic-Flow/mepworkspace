import { AssemblyMemberItemSpecification } from "./assembly-member-item-specification";

export class AssemblyMemberItemDto {
    itemId: string; // The id of a Cost Library Item
    specifications: AssemblyMemberItemSpecification[]; // One for each of the variables listed in AssemblyMember.lookupVariables
}
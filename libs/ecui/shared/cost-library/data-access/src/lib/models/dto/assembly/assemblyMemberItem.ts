import { AssemblyMemberItemSpecification } from "./assemblyMemberItemSpecification";

export class AssemblyMemberItemDto {
    itemId: string; // The id of a Cost Library Item
    specifications: AssemblyMemberItemSpecification[]; // One for each of the variables listed in AssemblyMember.lookupVariables
}
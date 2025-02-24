import { AssemblyMemberItemSpecification } from "../dto/assembly/assemblyMemberItemSpecification";
import { AssemblyMemberItemDto } from "../dto/assembly/assemblyMemberItem";

export class AssemblyMemberItem {
    itemId: string; // The id of a Cost Library Item
    costLibraryItemCode: string;
    costLibraryItemDescription: string;
    specifications: AssemblyMemberItemSpecification[]; // One for each of the variables listed in AssemblyMember.lookupVariables

    constructor(dto?: AssemblyMemberItemDto, costLibraryItems?: { id: string, description: string, code: string }[]) {
      if (dto)
        this.loadFromDto(dto, costLibraryItems)
    }

    loadFromDto(dto: AssemblyMemberItemDto, costLibraryItems: { id: string, description: string, code: string }[]) {
      let item = costLibraryItems ? costLibraryItems.firstOrDefault(item => item.id === dto.itemId) : undefined;
      
      this.itemId = dto.itemId;
      this.costLibraryItemCode = item ? item.code : "";
      this.costLibraryItemCode = item ? item.description : "";
      this.specifications = dto.specifications;
      }

      toDto(): AssemblyMemberItemDto {
        const dto = new AssemblyMemberItemDto();
        dto.itemId = dto.itemId;
        dto.specifications = this.specifications;

        return dto;
      }      
}
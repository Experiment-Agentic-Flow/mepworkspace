import { AssemblyMemberItemSpecification } from "../dto/assembly/assembly-member-item-specification";
import { AssemblyMemberItemDto } from "../dto/assembly/assembly-member-item";

export class AssemblyMemberItem {
    itemId: string; // The id of a Cost Library Item
    costLibraryItemCode: string;
    costLibraryItemDescription: string;
    specifications: AssemblyMemberItemSpecification[]; // One for each of the variables listed in AssemblyMember.lookupVariables

    constructor(dto?: AssemblyMemberItemDto, costLibraryItems?: { id: string, description: string, code: string }[]) {
      this.specifications = [];
      if (dto)
        this.loadFromDto(dto, costLibraryItems);
    }

    loadFromDto(dto: AssemblyMemberItemDto, costLibraryItems: { id: string, description: string, code: string }[]) {
      let item = costLibraryItems ? costLibraryItems.firstOrDefault(item => item.id === dto.itemId) : undefined;
      
      this.itemId = dto.itemId;
      this.costLibraryItemCode = item ? item.code : "";
      this.costLibraryItemDescription = item ? item.description : "";
      this.specifications = dto.specifications ?? [];
      }

    toDto(): AssemblyMemberItemDto {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = this.itemId;
      dto.specifications = this.specifications;

      return dto;
    }      
}
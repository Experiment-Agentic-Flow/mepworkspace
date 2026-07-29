import { AssemblyMemberItemSpecification } from '../dto/assembly/assembly-member-item-specification';
import { AssemblyMemberItemDto } from '../dto/assembly/assembly-member-item-dto';
import { Guid } from 'guid-typescript';

export class AssemblyMemberItem {
  id: string; // this is just for  table management, not part of the service data
  itemId: string; // The id of a Cost Library Item
  costLibraryItemCode: string;
  costLibraryItemDescription: string;
  costLibraryItemUnit: string;
  specifications: AssemblyMemberItemSpecification[]; // One for each of the variables listed in AssemblyMember.lookupVariables

  constructor(
    dto?: AssemblyMemberItemDto,
    costLibraryItems?: { id: string; description: string; code: string; takeoffUnit: string }[]
  ) {
    this.specifications = [];
    if (dto) {
      this.loadFromDto(dto, costLibraryItems);
    }
  }

  loadFromDto(
    dto: AssemblyMemberItemDto,
    costLibraryItems: { id: string; description: string; code: string; takeoffUnit: string }[]
  ) {
    let item = costLibraryItems ? costLibraryItems.find((item) => item.id === dto.itemId) : undefined;
    this.id = Guid.create().toString();
    this.itemId = dto.itemId;
    this.costLibraryItemCode = item ? item.code : '';
    this.costLibraryItemDescription = item ? item.description : '';
    this.costLibraryItemUnit = item ? item.takeoffUnit : '';
    this.specifications = dto.specifications
      ? dto.specifications.map((s) => AssemblyMemberItemSpecification.clone(s))
      : [];
  }

  toDto(): AssemblyMemberItemDto {
    const dto = new AssemblyMemberItemDto();
    dto.itemId = this.itemId;
    dto.specifications = this.specifications ? this.specifications.map((s) => s.clone()) : [];

    return dto;
  }

  get title() {
    return this.costLibraryItemCode + ' ' + this.costLibraryItemDescription;
  }

  clone(): AssemblyMemberItem {
    const cloned = new AssemblyMemberItem();
    Object.assign(cloned, this);
    if (this.specifications) {
      cloned.specifications = [];
      this.specifications.forEach((spec) => cloned.specifications.push(spec.clone()));
    }

    return cloned;
  }
}

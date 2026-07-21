import { AssemblyMemberItem } from './assembly-member-item';
import { AssemblyMemberType } from '../assembly-member-type';
import { AssemblyMemberDto } from '../assembly-member-dto';
import { FormulaMetaData } from '@hcworkspace/ecui/shared/formulas/model';

export class AssemblyMember {
  id: string; // This is a guid so that an estimate item can reference back to the cost library assembly member it came from
  order: number;
  code: string;
  description: string; // Lookup table name, item description, or pick item prompt
  unit: string;
  memberType = AssemblyMemberType.Item; // make sure we always have a member type
  lookupVariables: string[]; // The variables (names) to be used for specifications if this is a lookup, or to control whether a pick item or pick list is needed
  formulaDefinition: string; // Overrides regular item formulas. Uses the assembly variables.
  formulaMetaData: FormulaMetaData;
  items: AssemblyMemberItem[]; // Similar to cells of a lookup table in WinEst, or a list of items to pick from, or also stores a single, regular item
  costLibraryItemDescription: string; // just for UI, copy from the relevant AssemblyMemberItem
  costLibraryItemCode: string; // just for UI, copy from the relevant AssemblyMemberItem
  updateMember: boolean;

  constructor(
    dto?: AssemblyMemberDto,
    costLibraryItems?: { id: string; description: string; code: string; takeoffUnit: string }[]
  ) {
    if (dto) {
      this.loadFromDto(dto, costLibraryItems);
    }
  }

  get title(): string {
    let title = this.costLibraryItemCode;
    if (this.costLibraryItemCode && this.costLibraryItemDescription) {
      title += '   ' + this.costLibraryItemDescription;
    } else if (this.costLibraryItemDescription) {
      title = this.costLibraryItemDescription;
    }

    return title;
  }

  loadFromDto(
    dto: AssemblyMemberDto,
    costLibraryItems: { id: string; description: string; code: string; takeoffUnit: string }[]
  ) {
    this.id = dto.id;
    this.order = dto.order;
    this.code = dto.code;
    this.description = dto.description ?? '';
    this.unit = dto.unit ?? '';
    this.memberType = dto.memberType ?? AssemblyMemberType.Item; // make sure we always have a member type
    this.lookupVariables = dto.lookupVariables ? [...dto.lookupVariables] : [];
    this.formulaDefinition = dto.formulaDefinition;
    this.formulaMetaData = FormulaMetaData.fromDto(dto.formulaMetaData);
    this.items = dto.items ? dto.items.map((itemDto) => new AssemblyMemberItem(itemDto, costLibraryItems)) : [];
    if (this.items.length === 1) {
      this.costLibraryItemDescription = this.items[0].costLibraryItemDescription;
      this.costLibraryItemCode = this.items[0].costLibraryItemCode;
    }
    this.updateMember = dto.updateMember;
  }

  toDto(): AssemblyMemberDto {
    const dto = new AssemblyMemberDto();
    dto.id = this.id;
    dto.order = this.order;
    dto.code = this.code;
    dto.description = this.description ?? '';
    dto.unit = this.unit ?? '';
    dto.memberType = this.memberType;
    dto.lookupVariables = this.lookupVariables ? [...this.lookupVariables] : undefined;
    dto.formulaDefinition = this.formulaDefinition;
    dto.formulaMetaData = FormulaMetaData.toDto(this.formulaMetaData);
    dto.items = this.items ? this.items.map((item) => item.toDto()) : [];
    dto.updateMember = this.updateMember;

    return dto;
  }

  clone(): AssemblyMember {
    const cloned = new AssemblyMember();
    Object.assign(cloned, this);
    if (this.formulaMetaData) {
      cloned.formulaMetaData = new FormulaMetaData(this.formulaMetaData);
    }

    if (this.lookupVariables) {
      cloned.lookupVariables = [...this.lookupVariables];
    }

    if (this.items) {
      cloned.items = this.items.map((item) => item.clone());
    }

    return cloned;
  }
}

import { FormulaMetaDataDto } from '@hcworkspace/ecui/shared/formulas/model';
import { AssemblyMemberItemDto } from './dto/assembly/assembly-member-item';

export enum AssemblyMemberType {
  Item = 0,
  PickItem = 1,
  PickList = 2,
  Lookup = 3,
}

export class AssemblyMemberDto {
  id: string; // This is a guid so that an estimate item can reference back to the cost library assembly member it came from
  order: number;
  code: string;
  description: string; // Lookup table name, item description, or pick item prompt
  unit: string;
  memberType: AssemblyMemberType; // The type of this assembly member
  lookupVariables: string[]; // The variables (names) to be used for specifications if this is a lookup, or to control whether a pick item or pick list is needed
  formulaDefinition: string; // Overrides regular item formulas. Uses the assembly variables.
  formulaMetaData: FormulaMetaDataDto;
  items: AssemblyMemberItemDto[]; // Similar to cells of a lookup table in WinEst, or a list of items to pick from, or also stores a single, regular item
  updateMember: boolean;
}


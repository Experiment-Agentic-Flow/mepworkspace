import { AssemblyMemberItem } from '@hcworkspace/ecui/shared/cost-library/data-access';

export enum AssemblyMemberType {
  Item,
  PickItem,
  Lookup,
  PickList,
}

export class AssemblyMember {
  id: string; // This is a guid so that an estimate item can reference back to the cost library assembly member it came from
  order: number;
  description: string; // Lookup table name, item description, or pick item prompt
  unit: string;
  memberType: AssemblyMemberType; // The type of this assembly member
  lookupVariables: string[]; // The variables (names) to be used for specifications if this is a lookup, or to control whether a pick item or pick list is needed
  formulaDefinition: string; // Overrides regular item formulas. Uses the assembly variables.
  formulaMetaData: string;
  items: AssemblyMemberItem[]; // Similar to cells of a lookup table in WinEst, or a list of items to pick from, or also stores a single, regular item
  code: string;
  updateMember: boolean;
  // For UI purpose
  //memberTypeName: string;
  //isRowSelected: boolean;
  //count: number;
  //levelCode: string;
  //code: string;
}

// use FieldPath.nameof
// export enum AssemblyMemberFieldNames {
//   description = 'description',
//   unit = 'unit',
//   formulaDefinition = 'formulaDefinition',
//   memberTypeName = 'memberTypeName'
// }

import { FormulaMetaDataDto, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { AssemblyMemberDto } from './assembly-member-dto';

export class AssemblyDto {
  static constraints = {
    description: { minLength: 1, maxLength: 300 },
    code: { minLength: 0, maxLength: 30 },
    note: { minLength: 0, maxLength: undefined },
    itemDescription: { maxLength: 300 },
    fileName: { maxLength: 165 },
  };
  id: string;
  libraryId: string;
  code: string;
  description: string;
  unit: string;
  workBreakDownIds: { [wbsTypeCode: string]: string }; // Same as itemDto
  variables: Variable[]; // Leave undefined to use regular item formulas
  formulaDefinition: string;
  formulaMetaData: FormulaMetaDataDto;
  members: AssemblyMemberDto[];
  note: string;
  imageId: string;
  imageName: string;
  partNumber: string;
  originalId: string;
  isDeleted: boolean;
}

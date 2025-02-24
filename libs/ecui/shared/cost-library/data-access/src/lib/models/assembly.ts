import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { Guid } from 'guid-typescript';
import { AssemblyMemberDto } from './assemblyMember';
import { cloneDeep } from 'lodash';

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
  formulaMetaData: string;
  members: AssemblyMemberDto[];
  note: string;
  imageId: string;
  imageName: string;
  partNumber: string;
  originalId: string;
  isDeleted: boolean;
  
  static clone(assembly: AssemblyDto): AssemblyDto {
    let newAssembly = new AssemblyDto();
    newAssembly = cloneDeep(assembly);
    newAssembly.id = undefined;
    newAssembly.originalId = assembly.id;
    if (assembly.members) {
      newAssembly.members = assembly.members.map((m) => {
        const newAssemblyMember = new AssemblyMemberDto();
        Object.assign(newAssemblyMember, m);
        newAssemblyMember.id = Guid.create().toString();
        return newAssemblyMember;
      });
    }

    if (assembly.variables) {
      newAssembly.variables = assembly.variables.map((v) => {
        const newAssemblyVariable = new Variable();
        Object.assign(newAssemblyVariable, v);
        newAssemblyVariable.id = Guid.create().toString();
        return newAssemblyVariable;
      });
    }

    return newAssembly;
  }
}

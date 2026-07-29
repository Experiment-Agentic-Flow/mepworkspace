import { FormulaMetaData, FormulaMetaDataDto, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AssemblyMember } from '../viewmodel/assembly-member';
import { AssemblyDto } from '../assembly';
import { AssemblyMemberDto } from '../assembly-member-dto';

export class Assembly {
  id: string;
  libraryId: string;
  code: string;
  description: string;
  unit: string;
  note: string;
  imageId: string | null;
  imageName: string | null;
  members: AssemblyMember[];
  variables: Variable[];
  formulaDefinition: string;
  formulaMetaData: FormulaMetaData;
  wbsItemsByCode: { [wbsTypeCode: string]: WbsItem };

  focused = false;

  constructor() {
    this.members = [];
    this.variables = [];
    this.wbsItemsByCode = {};
  }

  static loadAssemblyFormulaIntoDto(
    assembly: AssemblyDto | Assembly,
    dto: {
      id: string;
      name: string;
      formulaDefinition: string;
      formulaMetaData: FormulaMetaDataDto;
      unit: string;
      variables: { name: string; unit: string }[];
    }
  ) {
    dto.id = assembly.id;
    dto.name = assembly.description ?? '';
    dto.formulaDefinition = assembly.formulaDefinition ? assembly.formulaDefinition.trim() : '';
    dto.formulaMetaData = FormulaMetaData.toDto(assembly.formulaMetaData);
    dto.unit = assembly.unit ?? '';
    dto.variables = assembly.variables ? assembly.variables.map((v) => Variable.clone(v)) : [];
  }

  static loadAssemblyMemberFormulaIntoDto(
    assemblyMember: AssemblyMemberDto | AssemblyMember,
    assembly: AssemblyDto | Assembly,
    dto: {
      id: string;
      name: string;
      formulaDefinition: string;
      formulaMetaData: FormulaMetaDataDto;
      unit: string;
      variables: { name: string; unit: string }[];
    }
  ) {
    dto.id = assemblyMember.id;
    dto.name = assemblyMember.description ?? '';
    dto.formulaDefinition = assemblyMember.formulaDefinition ? assemblyMember.formulaDefinition.trim() : '';
    dto.formulaMetaData = FormulaMetaData.toDto(assemblyMember.formulaMetaData);
    dto.unit = assemblyMember.unit ?? '';
    dto.variables = assembly.variables ? assembly.variables.map((v) => Variable.clone(v)) : [];
  }

  loadFromDto(
    dto: AssemblyDto,
    systemWbsItems: WbsItem[],
    costLibraryItems: { id: string; description: string; code: string; takeoffUnit: string }[]
  ) {
    this.id = dto.id;
    this.libraryId = dto.libraryId;
    this.code = dto.code;
    this.description = dto.description ?? '';
    this.unit = dto.unit ?? '';
    this.note = dto.note ?? '';
    this.imageId = dto.imageId;
    this.imageName = dto.imageName;
    this.members = dto.members
      ? dto.members.map((member) => {
          return new AssemblyMember(member, costLibraryItems);
        })
      : [];
    this.variables = dto.variables ? dto.variables.map((v) => Variable.clone(v)) : [];
    this.formulaDefinition = dto.formulaDefinition;
    this.formulaMetaData = FormulaMetaData.fromDto(dto.formulaMetaData);

    this.wbsItemsByCode = {};
    let workBreakDownIds = dto.workBreakDownIds;
    if (workBreakDownIds && systemWbsItems.length) {
      Object.keys(workBreakDownIds).forEach((key) => {
        const wbsid = workBreakDownIds[key];
        if (wbsid) {
          const wbsItem = systemWbsItems.find((w) => w.id === wbsid);
          if (wbsItem) {
            this.wbsItemsByCode[key] = wbsItem;
          }
        }
      });
    }
  }

  toDto(): AssemblyDto {
    const dto = new AssemblyDto();
    dto.id = this.id;
    dto.libraryId = this.libraryId;
    dto.code = this.code;
    dto.description = this.description ?? '';
    dto.unit = this.unit ?? '';
    dto.note = this.note ?? '';
    dto.imageId = this.imageId;
    dto.imageName = this.imageName;
    dto.members = this.members ? this.members.map((member) => member.toDto()) : [];
    dto.variables = this.variables ? this.variables.map((v) => Variable.clone(v)) : [];
    dto.formulaDefinition = this.formulaDefinition;
    dto.formulaMetaData = FormulaMetaData.toDto(this.formulaMetaData);

    dto.workBreakDownIds = {};
    if (this.wbsItemsByCode) {
      Object.keys(this.wbsItemsByCode).forEach((key) => {
        const wbsItem = this.wbsItemsByCode[key];
        if (wbsItem) {
          dto.workBreakDownIds[key] = wbsItem.id;
        }
      });
    }

    return dto;
  }

  clone(): Assembly {
    const cloned = new Assembly();
    Object.assign(cloned, this);
    cloned.formulaMetaData = new FormulaMetaData(this.formulaMetaData);
    cloned.variables = [];
    if (this.variables) this.variables.forEach((v) => cloned.variables.push(Variable.clone(v)));
    cloned.members = [];
    if (this.members) this.members.forEach((m) => cloned.members.push(m.clone()));

    return cloned;
  }

  get isNewAssembly(): boolean {
    return this.id == undefined;
  }

  assignWbsItemByWbsTypeCode(wbsTypeCode: string, wbs: WbsItem) {
    if (wbs) {
      this.wbsItemsByCode[wbsTypeCode] = wbs;
    } else {
      delete this.wbsItemsByCode[wbsTypeCode];
    }
  }

  getWbsItemByWbsTypeCode(wbsTypeCode: string): WbsItem {
    return this.wbsItemsByCode[wbsTypeCode];
  }

  hasWbsItemByWbsTypeCode(wbsTypeCode: string): boolean {
    if (this.wbsItemsByCode) {
      const wbsItem = this.wbsItemsByCode[wbsTypeCode];
      return wbsItem !== undefined;
    }

    return false;
  }
}

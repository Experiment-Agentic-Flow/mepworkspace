import { Variable } from 'libs/ecui/shared/formulas/feature/src/lib/dto/variable';
import { Wbs as WbsVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AssemblyMember } from '../assemblyMember';
import { AssemblyDto } from '../assembly';

export class Assembly {
  id: string;
  libraryId: string;
  code: string;
  description: string;
  unit: string;
  note: string;
  imageId: string;
  imageName: string;
  members: AssemblyMember[];
  variables: Variable[];
  formulaDefinition: string;
  formulaMetaData: string;    
  wbses: { [wbsTypeCode: string]: WbsVM };
  systemWbses: WbsVM[];

  // TODO: Add more properties

  static fromDto(dto: AssemblyDto): Assembly {
    const vm = new Assembly();
    vm.loadFromDto(dto);
    return vm;
  }

  static loadAssemblyFormulaIntoDto(assembly: AssemblyDto | Assembly, dto: { id: string, name: string, formulaDefinition: string, formulaMetaData: string, unit: string, variables: { name: string, unit: string }[] }) {
    dto.id = assembly.id;
    dto.name = assembly.description ?? "";
    dto.formulaDefinition = assembly.formulaDefinition ? assembly.formulaDefinition.trim() : "";
    dto.formulaMetaData = assembly.formulaMetaData;
    dto.unit = assembly.unit ?? ""
    dto.variables = assembly.variables;
  }

  static loadAssemblyMemberFormulaIntoDto(assemblyMember: AssemblyMember, assembly: AssemblyDto | Assembly, dto: { id: string, name: string, formulaDefinition: string, formulaMetaData: string, unit: string, variables: { name: string, unit: string }[] }) {
    dto.id = assemblyMember.id;
    dto.name = assemblyMember.description ?? "";
    dto.formulaDefinition = assemblyMember.formulaDefinition ? assemblyMember.formulaDefinition.trim() : "";
    dto.formulaMetaData = assemblyMember.formulaMetaData;
    dto.unit = assemblyMember.unit ?? "";
    dto.variables = assembly.variables;
  }

  loadFromDto(dto: AssemblyDto) {
    this.id = dto.id;
    this.libraryId = dto.libraryId;
    this.code = dto.code;
    this.description = dto.description ?? "";
    this.unit = dto.unit ?? "";
    this.note = dto.note ?? "";
    this.imageId = dto.imageId;
    this.imageName = dto.imageName;
    this.members = dto.members;
    this.variables = dto.variables;
    this.formulaDefinition = dto.formulaDefinition;
    this.formulaMetaData = dto.formulaMetaData;

    // cleanup
    if (this.variables) {
      this.variables.forEach(fv => {
        if (typeof fv["default"] === "number") {
          fv.initialValue = fv["default"];
          delete(fv["default"])
        }
        if (typeof fv["variableType"] === "string" || typeof fv["variableType"] === "number") {
          delete(fv["variableType"]);
        }
        if (fv["updateVariable"] != undefined) {
          delete(fv["updateVariable"]);
        }
      });
    }
    
    this.wbses = {};
    let workBreakDownIds = dto.workBreakDownIds;
    // TODO: remove this transitional code
    if (workBreakDownIds === undefined)
      workBreakDownIds = dto["wbses"];
      
    if (workBreakDownIds) {
      Object.keys(workBreakDownIds).forEach(key => {
        const wbsid = workBreakDownIds[key];
        if (wbsid) {
          const wbsvm = this.systemWbses.find(w => w.id === wbsid);
          this.wbses[key] = wbsvm;
        }
      });
    }
  }

  toDto(): AssemblyDto {
    const dto = new AssemblyDto();
    dto.id = this.id;
    dto.libraryId = this.libraryId;
    dto.code = this.code;
    dto.description = this.description ?? "";
    dto.unit = this.unit ?? "";
    dto.note = this.note ?? "";
    dto.imageId = this.imageId;
    dto.imageName = this.imageName;
    dto.members = this.members;
    dto.variables = this.variables;
    dto.formulaDefinition = this.formulaDefinition;
    dto.formulaMetaData = this.formulaMetaData;
      
    dto.workBreakDownIds = {};
    if(this.wbses) {
      Object.keys(this.wbses).forEach(key => {
        const wbsItem = this.wbses[key];
        if (wbsItem)
          dto.workBreakDownIds[key] = wbsItem.id;
      });
      return dto;
    }
  }

  get isNewAssembly(): boolean {
    return this.id == null;
  }

  assignWbsItemByWbsTypeCode(wbsTypeCode: string, wbs: WbsVM) {
    if (wbs) this.wbses[wbsTypeCode] = wbs;
    else delete this.wbses[wbsTypeCode];
  }

  getWbsItemByWbsTypeCode(wbsTypeCode: string): WbsVM {
    return this.wbses[wbsTypeCode];
  }

  hasWbsItemByWbsTypeCode(wbsTypeCode: string): boolean {
    if (this.wbses) {
      const wbsItem = this.wbses[wbsTypeCode];
      return wbsItem !== undefined;
    }
    return undefined;
  }
}

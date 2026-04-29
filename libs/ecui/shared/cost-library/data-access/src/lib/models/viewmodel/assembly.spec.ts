import { AssemblyDto } from "../assembly";
import { Assembly } from "./assembly";
import { WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AssemblyMember } from "./assembly-member";
import { FormulaMetaData } from "@hcworkspace/ecui/shared/formulas/model";

describe('Assembly', () => {
  let subject: Assembly;

  beforeEach(() => {
    subject = new Assembly();
  });

  describe('loadFromDto', () => {
    it('should loadFromDto', () => {
      let dto = new AssemblyDto();
      dto.id = "1";
      dto.workBreakDownIds = {};

      subject.loadFromDto(dto, [], []);
      expect(subject.id).toBe("1");
      expect(subject.members.length).toBe(0);

      let wbsItem = new WbsItem();
      wbsItem.id = "123";
      dto.workBreakDownIds = { wbsTypeCode: wbsItem.id };
      subject.loadFromDto(dto, [wbsItem], [ {id: "1", description: "desc1", code: "code1"}]);

      expect(Object.keys(dto.workBreakDownIds).length).toBe(Object.keys(subject.wbsItemsByCode).length);
    });
  });

  describe('toDto', () => {
    it('should toDto', () => {
      subject.id = "1";
      let dto = subject.toDto();
      expect(dto.id).toBe("1");
      expect(Object.keys(dto.workBreakDownIds).length).toBe(Object.keys(subject.wbsItemsByCode).length);
    });
  });

  describe('loadAssemblyFormulaIntoDto', () => {
    it('should loadAssemblyFormulaIntoDto', () => {
      let dto = {} as { id: string, name: string, formulaDefinition: string, formulaMetaData: FormulaMetaData, unit: string, variables: { name: string, unit: string }[]};

      subject.id = "1";
      Assembly.loadAssemblyFormulaIntoDto(subject, dto);

      expect(dto.id).toBe(subject.id);
    });
  });

  describe('loadAssemblyMemberFormulaIntoDto', () => {
    it('should loadAssemblyMemberFormulaIntoDto', () => {
      let member = new AssemblyMember();
      let dto = {} as { id: string, name: string, formulaDefinition: string, formulaMetaData: FormulaMetaData, unit: string, variables: { name: string, unit: string }[]};

      member.id = "1";
      Assembly.loadAssemblyMemberFormulaIntoDto(member, subject, dto);

      expect(dto.id).toBe(member.id);
    });
  });

  describe('assignWbsItemByWbsTypeCode', () => {
    it('should assignWbsItemByWbsTypeCode/getWbsItemByWbsTypeCode/hasWbsItemByWbsTypeCode', () => {
      let wbsItem = new WbsItem();
      wbsItem.id = "id1";
      wbsItem.name = "name1";

      subject.wbsItemsByCode = {};
      expect(subject.hasWbsItemByWbsTypeCode("CSI")).toBe(false);

      subject.assignWbsItemByWbsTypeCode("CSI", wbsItem);
      let result = subject.getWbsItemByWbsTypeCode("CSI");
      expect(result.id).toBe(wbsItem.id);

      expect(subject.hasWbsItemByWbsTypeCode("CSI")).toBe(true);
    });
  });
});

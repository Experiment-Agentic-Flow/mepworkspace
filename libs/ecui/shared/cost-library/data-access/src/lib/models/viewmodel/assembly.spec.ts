import { AssemblyDto } from '../assembly';
import { AssemblyMemberDto } from '../assembly-member-dto';
import { Assembly } from './assembly';
import { WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AssemblyMember } from './assembly-member';
import { FormulaMetaData, Variable } from '@hcworkspace/ecui/shared/formulas/model';

describe('Assembly', () => {
  let subject: Assembly;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new Assembly();
  });

  describe('loadFromDto', () => {
    it('should map all scalar properties from dto when dto has values', () => {
      const dto = new AssemblyDto();
      dto.id = '1';
      dto.libraryId = 'lib1';
      dto.code = 'CODE1';
      dto.description = 'Test Assembly';
      dto.unit = 'EA';
      dto.note = 'Some note';
      dto.imageId = 'img1';
      dto.imageName = 'image.png';
      dto.workBreakDownIds = {};

      subject.loadFromDto(dto, [], []);

      expect(subject.id).toBe('1');
      expect(subject.libraryId).toBe('lib1');
      expect(subject.code).toBe('CODE1');
      expect(subject.description).toBe('Test Assembly');
      expect(subject.unit).toBe('EA');
      expect(subject.note).toBe('Some note');
      expect(subject.imageId).toBe('img1');
      expect(subject.imageName).toBe('image.png');
      expect(subject.members.length).toBe(0);
    });

    it('should map wbs items by type code when workBreakDownIds and systemWbsItems are provided', () => {
      const dto = new AssemblyDto();
      dto.id = '1';
      const wbsItem = new WbsItem();
      wbsItem.id = '123';
      dto.workBreakDownIds = { wbsTypeCode: wbsItem.id };

      subject.loadFromDto(dto, [wbsItem], [{ id: '1', description: 'desc1', code: 'code1' }]);

      expect(Object.keys(subject.wbsItemsByCode).length).toBe(1);
      expect(subject.wbsItemsByCode['wbsTypeCode']).toBe(wbsItem);
    });

    it('should map members from dto when members array is provided', () => {
      const dto = new AssemblyDto();
      dto.id = '1';
      dto.workBreakDownIds = {};
      const memberDto = new AssemblyMemberDto();
      memberDto.id = 'm1';
      dto.members = [memberDto];

      subject.loadFromDto(dto, [], []);

      expect(subject.members.length).toBe(1);
      expect(subject.members[0].id).toBe('m1');
    });
  });

  describe('toDto', () => {
    it('should map all scalar properties to dto when assembly has values', () => {
      subject.id = '1';
      subject.libraryId = 'lib1';
      subject.code = 'CODE1';
      subject.description = 'Test Assembly';
      subject.unit = 'EA';
      subject.note = 'Some note';
      subject.imageId = 'img1';
      subject.imageName = 'image.png';

      const dto = subject.toDto();

      expect(dto.id).toBe('1');
      expect(dto.libraryId).toBe('lib1');
      expect(dto.code).toBe('CODE1');
      expect(dto.description).toBe('Test Assembly');
      expect(dto.unit).toBe('EA');
      expect(dto.note).toBe('Some note');
      expect(dto.imageId).toBe('img1');
      expect(dto.imageName).toBe('image.png');
      expect(dto.members.length).toBe(0);
    });

    it('should map wbsItemsByCode to workBreakDownIds when wbsItemsByCode is populated', () => {
      subject.id = '1';
      const wbsItem = new WbsItem();
      wbsItem.id = 'wbs123';
      subject.wbsItemsByCode = { CSI: wbsItem };

      const dto = subject.toDto();

      expect(Object.keys(dto.workBreakDownIds).length).toBe(1);
      expect(dto.workBreakDownIds['CSI']).toBe('wbs123');
    });
  });

  describe('loadAssemblyFormulaIntoDto', () => {
    it('should map all assembly formula properties to dto when assembly has values', () => {
      const dto = {} as {
        id: string;
        name: string;
        formulaDefinition: string;
        formulaMetaData: FormulaMetaData;
        unit: string;
        variables: { name: string; unit: string }[];
      };
      const variable = new Variable('123', 'X', 'EA', []);
      subject.id = '1';
      subject.description = 'Assembly Desc';
      subject.formulaDefinition = '  x + y  ';
      subject.unit = 'LF';
      subject.variables = [variable];

      Assembly.loadAssemblyFormulaIntoDto(subject, dto);

      expect(dto.id).toBe('1');
      expect(dto.name).toBe('Assembly Desc');
      expect(dto.formulaDefinition).toBe('x + y');
      expect(dto.unit).toBe('LF');
      expect(dto.variables.length).toBe(1);
      expect(dto.variables[0].unit).toBe(subject.variables[0].unit);
      expect(dto.variables[0].name).toBe(subject.variables[0].name);
    });

    it('should use empty strings for name, formulaDefinition, and unit when they are undefined', () => {
      const dto = {} as {
        id: string;
        name: string;
        formulaDefinition: string;
        formulaMetaData: FormulaMetaData;
        unit: string;
        variables: { name: string; unit: string }[];
      };

      subject.id = '1';
      subject.description = undefined;
      subject.formulaDefinition = undefined;
      subject.unit = undefined;

      Assembly.loadAssemblyFormulaIntoDto(subject, dto);

      expect(dto.name).toBe('');
      expect(dto.formulaDefinition).toBe('');
      expect(dto.unit).toBe('');
    });
  });

  describe('loadAssemblyMemberFormulaIntoDto', () => {
    it('should map all assembly member formula properties to dto when member has values', () => {
      const member = new AssemblyMember();
      const dto = {} as {
        id: string;
        name: string;
        formulaDefinition: string;
        formulaMetaData: FormulaMetaData;
        unit: string;
        variables: { name: string; unit: string }[];
      };

      member.id = '1';
      member.description = 'Member Desc';
      member.formulaDefinition = '  a * b  ';
      member.unit = 'LF';
      subject.variables = [new Variable('456', 'a', 'EA', [])];

      Assembly.loadAssemblyMemberFormulaIntoDto(member, subject, dto);

      expect(dto.id).toBe('1');
      expect(dto.name).toBe('Member Desc');
      expect(dto.formulaDefinition).toBe('a * b');
      expect(dto.unit).toBe('LF');
      expect(dto.variables).toEqual(expect.arrayContaining(subject.variables));
    });

    it('should use assembly variables (not member variables) when populating dto variables', () => {
      const member = new AssemblyMember();
      const dto = {} as {
        id: string;
        name: string;
        formulaDefinition: string;
        formulaMetaData: FormulaMetaData;
        unit: string;
        variables: { name: string; unit: string }[];
      };

      member.id = '1';
      subject.variables = [new Variable('1234', 'assemblyVar', 'EA', [])];

      Assembly.loadAssemblyMemberFormulaIntoDto(member, subject, dto);

      expect(dto.variables).toEqual(expect.arrayContaining(subject.variables));
    });
  });

  describe('clone', () => {
    it('should clone', () => {
      let member = new Assembly();

      member.id = 'id1';
      member.code = 'code1';
      member.description = 'description1';
      member.formulaDefinition = 'fdef';
      member.variables = [new Variable()];
      member.variables[0].name = 'v1';
      member.variables[0].unit = 'ft';
      member.variables[0].initialValue = 5;

      let cloned = member.clone();

      expect(cloned.id).toBe(member.id);
      expect(cloned.description).toBe(member.description);
      expect(cloned.code).toBe(member.code);
      expect(cloned.variables?.length).toBe(member.variables?.length);
      expect(cloned.variables[0].id).toBe(member.variables[0].id);
      expect(cloned.variables[0].name).toBe(member.variables[0].name);
      expect(cloned.variables[0].unit).toBe(member.variables[0].unit);
    });
  });

  describe('isNewAssembly', () => {
    it('should get isNewAssembly', () => {
      expect(subject.isNewAssembly).toBeTruthy();
      subject.id = '1';
      expect(subject.isNewAssembly).toBeFalsy();
    });
  });

  describe('assignWbsItemByWbsTypeCode', () => {
    it('should assign and retrieve wbs item by code when wbs item is valid', () => {
      const wbsItem = new WbsItem();
      wbsItem.id = 'id1';
      wbsItem.name = 'name1';

      subject.wbsItemsByCode = {};
      expect(subject.hasWbsItemByWbsTypeCode('CSI')).toBe(false);

      subject.assignWbsItemByWbsTypeCode('CSI', wbsItem);
      const result = subject.getWbsItemByWbsTypeCode('CSI');

      expect(result.id).toBe(wbsItem.id);
      expect(result.name).toBe(wbsItem.name);
      expect(subject.hasWbsItemByWbsTypeCode('CSI')).toBe(true);
    });

    it('should remove wbs item when null is assigned for an existing wbs type code', () => {
      const wbsItem = new WbsItem();
      wbsItem.id = 'id1';

      subject.assignWbsItemByWbsTypeCode('CSI', wbsItem);
      expect(subject.hasWbsItemByWbsTypeCode('CSI')).toBe(true);

      subject.assignWbsItemByWbsTypeCode('CSI', null);
      expect(subject.hasWbsItemByWbsTypeCode('CSI')).toBe(false);
    });
  });
});

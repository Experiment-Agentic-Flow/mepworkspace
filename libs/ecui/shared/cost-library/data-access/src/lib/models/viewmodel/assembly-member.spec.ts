import { FormulaMetaData, FormulaMetaDataDto } from '@hcworkspace/ecui/shared/formulas/model';
import { AssemblyMemberDto } from '../assembly-member-dto';
import { AssemblyMemberType } from '../assembly-member-type';
import { AssemblyMemberItemDto } from '../dto/assembly/assembly-member-item-dto';
import { AssemblyMember } from './assembly-member';
import { AssemblyMemberItem } from './assembly-member-item';

describe('AssemblyMember', () => {
  let subject: AssemblyMember;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new AssemblyMember();
  });

  describe('constructor', () => {
    it('should construct with undefined properties when no dto is provided', () => {
      const member = new AssemblyMember();
      expect(member.id).toBeUndefined();
      expect(member.order).toBeUndefined();
      expect(member.items).toBeUndefined();
    });

    it('should default memberType to Item when no dto is provided', () => {
      const member = new AssemblyMember();
      expect(member.memberType).toBe(AssemblyMemberType.Item);
    });

    it('should default memberType to Item when dto.memberType is undefined', () => {
      const dto = new AssemblyMemberDto();
      dto.memberType = undefined;

      const member = new AssemblyMember(dto, []);

      expect(member.memberType).toBe(AssemblyMemberType.Item);
    });

    it('should construct and populate all fields when dto is provided', () => {
      const dto = new AssemblyMemberDto();
      dto.id = 'guid-1';
      dto.order = 3;
      dto.code = 'CODE1';
      dto.description = 'Test Description';
      dto.unit = 'EA';
      dto.memberType = AssemblyMemberType.Item;
      dto.lookupVariables = ['var1', 'var2'];
      dto.formulaDefinition = 'x + y';
      dto.updateMember = true;

      const member = new AssemblyMember(dto, []);

      expect(member.id).toBe('guid-1');
      expect(member.order).toBe(3);
      expect(member.code).toBe('CODE1');
      expect(member.description).toBe('Test Description');
      expect(member.unit).toBe('EA');
      expect(member.memberType).toBe(AssemblyMemberType.Item);
      expect(member.lookupVariables).toEqual(['var1', 'var2']);
      expect(member.formulaDefinition).toBe('x + y');
      expect(member.updateMember).toBe(true);
      expect(member.items).toEqual([]);
    });
  });

  describe('title', () => {
    it('should return only the code when description is empty', () => {
      subject.costLibraryItemCode = 'A';
      subject.costLibraryItemDescription = '';
      expect(subject.title).toBe('A');
    });

    it('should return code and description separated by spaces when both are set', () => {
      subject.costLibraryItemCode = 'A';
      subject.costLibraryItemDescription = 'B';
      expect(subject.title).toBe('A   B');
    });

    it('should return only the description when code is empty', () => {
      subject.costLibraryItemCode = '';
      subject.costLibraryItemDescription = 'B';
      expect(subject.title).toBe('B');
    });
  });

  describe('clone', () => {
    it('should clone', () => {
      let member = new AssemblyMember();

      member.id = 'id1';
      member.code = 'code1';
      member.description = 'description1';
      member.lookupVariables = ['v1', 'v2'];
      member.formulaMetaData = new FormulaMetaData();
      member.formulaDefinition = 'v1 + v2';
      member.items = [new AssemblyMemberItem()];
      member.items[0].id = '1';
      member.items[0].itemId = 'id1';
      member.items[0].costLibraryItemCode = 'clic1';
      member.items[0].costLibraryItemDescription = 'clid1';
      member.items[0].costLibraryItemUnit = 'cliu1';
      member.items[0].itemId = 'iid1';

      let cloned = member.clone();

      expect(cloned.id).toBe(member.id);
      expect(cloned.description).toBe(member.description);
      expect(cloned.code).toBe(member.code);
      expect(cloned.formulaMetaData).toEqual(expect.objectContaining(member.formulaMetaData));
      expect(cloned.formulaDefinition).toBe(member.formulaDefinition);
      expect(cloned.lookupVariables?.length).toBe(member.lookupVariables?.length);
      expect(cloned.lookupVariables[0]).toBe(member.lookupVariables[0]);
      expect(cloned.lookupVariables[1]).toBe(member.lookupVariables[1]);

      expect(cloned.items?.length).toBe(member.items?.length);
      expect(cloned.items[0].id).toBe(member.items[0].id);
      expect(cloned.items[0].itemId).toBe(member.items[0].itemId);
      expect(cloned.items[0].costLibraryItemCode).toBe(member.items[0].costLibraryItemCode);
      expect(cloned.items[0].costLibraryItemDescription).toBe(member.items[0].costLibraryItemDescription);
      expect(cloned.items[0].costLibraryItemUnit).toBe(member.items[0].costLibraryItemUnit);
    });

    it('should clone sparse - do not create data that is not there', () => {
      let member = new AssemblyMember();

      member.id = 'id1';
      member.code = 'code1';

      let cloned = member.clone();

      expect(cloned.id).toBe(member.id);
      expect(cloned.description).toBeUndefined();
      expect(cloned.formulaDefinition).toBeUndefined();
      expect(cloned.formulaMetaData).toBeUndefined();
      expect(cloned.code).toBe(member.code);
      expect(cloned.lookupVariables).toBeUndefined();
      expect(cloned.items).toBeUndefined();
    });
  });

  describe('loadFromDto', () => {
    it('should map all scalar fields from dto when called with a fully populated dto', () => {
      const dto = new AssemblyMemberDto();
      dto.id = 'guid-1';
      dto.order = 5;
      dto.code = 'CODE1';
      dto.description = 'desc';
      dto.unit = 'LF';
      dto.memberType = AssemblyMemberType.Lookup;
      dto.lookupVariables = ['v1'];
      dto.formulaDefinition = 'a * b';
      dto.updateMember = true;

      subject.loadFromDto(dto, []);

      expect(subject.id).toBe('guid-1');
      expect(subject.order).toBe(5);
      expect(subject.code).toBe('CODE1');
      expect(subject.description).toBe('desc');
      expect(subject.unit).toBe('LF');
      expect(subject.memberType).toBe(AssemblyMemberType.Lookup);
      expect(subject.lookupVariables).toEqual(['v1']);
      expect(subject.formulaDefinition).toBe('a * b');
      expect(subject.updateMember).toBe(true);
    });

    it('should set description and unit to empty string when dto values are null', () => {
      const dto = new AssemblyMemberDto();
      dto.description = null;
      dto.unit = null;

      subject.loadFromDto(dto, []);

      expect(subject.description).toBe('');
      expect(subject.unit).toBe('');
    });

    it('should set items to empty array when dto has no items', () => {
      const dto = new AssemblyMemberDto();

      subject.loadFromDto(dto, []);

      expect(subject.items).toEqual([]);
    });

    it('should default memberType to Item when dto.memberType is undefined', () => {
      const dto = new AssemblyMemberDto();
      dto.memberType = undefined;

      subject.loadFromDto(dto, []);

      expect(subject.memberType).toBe(AssemblyMemberType.Item);
    });

    it('should map multiple items from dto when dto has multiple items', () => {
      const dto = new AssemblyMemberDto();
      const itemDto1 = new AssemblyMemberItemDto();
      itemDto1.itemId = 'item-1';
      const itemDto2 = new AssemblyMemberItemDto();
      itemDto2.itemId = 'item-2';
      dto.items = [itemDto1, itemDto2];
      const costLibraryItems = [
        { id: 'item-1', description: 'Desc1', code: 'Code1' },
        { id: 'item-2', description: 'Desc2', code: 'Code2' },
      ];

      subject.loadFromDto(dto, costLibraryItems);

      expect(subject.items.length).toBe(2);
      expect(subject.items[0].itemId).toBe('item-1');
      expect(subject.items[0].costLibraryItemCode).toBe('Code1');
      expect(subject.items[1].itemId).toBe('item-2');
      expect(subject.items[1].costLibraryItemCode).toBe('Code2');
    });

    it('should set costLibraryItemDescription and costLibraryItemCode from item when items has exactly one entry', () => {
      const dto = new AssemblyMemberDto();
      const itemDto = new AssemblyMemberItemDto();
      itemDto.itemId = 'item-1';
      dto.items = [itemDto];

      subject.loadFromDto(dto, [{ id: 'item-1', description: 'desc1', code: 'code1' }]);

      expect(subject.costLibraryItemDescription).toBe('desc1');
      expect(subject.costLibraryItemCode).toBe('code1');
    });

    it('should not set costLibraryItemDescription and costLibraryItemCode when items has multiple entries', () => {
      const dto = new AssemblyMemberDto();
      const item1 = new AssemblyMemberItemDto();
      item1.itemId = 'item-1';
      const item2 = new AssemblyMemberItemDto();
      item2.itemId = 'item-2';
      dto.items = [item1, item2];

      subject.loadFromDto(dto, [
        { id: 'item-1', description: 'desc1', code: 'code1' },
        { id: 'item-2', description: 'desc2', code: 'code2' },
      ]);

      expect(subject.costLibraryItemDescription).toBeUndefined();
      expect(subject.costLibraryItemCode).toBeUndefined();
    });

    it('should initialize formulaMetaData from dto when formulaMetaData is provided', () => {
      const dto = new AssemblyMemberDto();
      const fmd = new FormulaMetaDataDto();
      fmd.isProcedure = true;
      fmd.hasDefinitionError = false;
      fmd.variablesUsed = ['x'];
      fmd.formulasUsed = ['f1'];
      fmd.errors = [];
      dto.formulaMetaData = fmd;

      subject.loadFromDto(dto, []);

      expect(subject.formulaMetaData.isProcedure).toBe(true);
      expect(subject.formulaMetaData.hasDefinitionError).toBe(false);
      expect(subject.formulaMetaData.variablesUsed).toEqual(['x']);
      expect(subject.formulaMetaData.formulasUsed).toEqual(['f1']);
    });
  });

  describe('toDto', () => {
    it('should map all fields to dto when called on a fully populated member', () => {
      subject.id = 'guid-1';
      subject.order = 2;
      subject.code = 'CODE2';
      subject.description = 'some desc';
      subject.unit = 'EA';
      subject.memberType = AssemblyMemberType.PickItem;
      subject.lookupVariables = ['a', 'b'];
      subject.formulaDefinition = 'x / y';
      subject.items = [];
      subject.formulaMetaData = new FormulaMetaData();
      subject.formulaMetaData.isProcedure = true;
      subject.formulaMetaData.variablesUsed = ['x'];
      subject.updateMember = true;

      const dto = subject.toDto();

      expect(dto.id).toBe('guid-1');
      expect(dto.order).toBe(2);
      expect(dto.code).toBe('CODE2');
      expect(dto.description).toBe('some desc');
      expect(dto.unit).toBe('EA');
      expect(dto.memberType).toBe(AssemblyMemberType.PickItem);
      expect(dto.lookupVariables).toEqual(['a', 'b']);
      expect(dto.formulaDefinition).toBe('x / y');
      expect(dto.items).toEqual([]);
      expect(dto.formulaMetaData).toBeDefined();
      expect(dto.formulaMetaData.isProcedure).toBe(true);
      expect(dto.formulaMetaData.variablesUsed).toEqual(['x']);
      expect(dto.updateMember).toBe(true);
    });

    it('should map items to dto items when items are present', () => {
      const memberDto = new AssemblyMemberDto();
      const itemDto = new AssemblyMemberItemDto();
      itemDto.itemId = 'item-1';
      memberDto.items = [itemDto];
      subject.loadFromDto(memberDto, [{ id: 'item-1', description: 'desc', code: 'code' }]);

      const result = subject.toDto();

      expect(result.items.length).toBe(1);
      expect(result.items[0].itemId).toBe('item-1');
    });

    it('should set description and unit to empty string when member values are undefined', () => {
      subject.description = undefined;
      subject.unit = undefined;
      subject.items = [];
      subject.formulaMetaData = new FormulaMetaData();

      const dto = subject.toDto();

      expect(dto.description).toBe('');
      expect(dto.unit).toBe('');
    });
  });
});

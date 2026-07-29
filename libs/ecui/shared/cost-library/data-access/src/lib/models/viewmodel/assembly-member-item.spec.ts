import { AssemblyMemberItemDto } from '../dto/assembly/assembly-member-item-dto';
import { AssemblyMemberItemSpecification } from '../dto/assembly/assembly-member-item-specification';
import { AssemblyMemberItem } from './assembly-member-item';

describe('AssemblyMemberItem', () => {
  let subject: AssemblyMemberItem;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new AssemblyMemberItem();
  });

  describe('constructor', () => {
    it('should initialize with empty specifications when no dto is provided', () => {
      expect(subject.specifications).toEqual([]);
      expect(subject.itemId).toBeUndefined();
      expect(subject.costLibraryItemCode).toBeUndefined();
      expect(subject.costLibraryItemDescription).toBeUndefined();
    });

    it('should load from dto when dto is provided', () => {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = '1';
      const spec = new AssemblyMemberItemSpecification();
      spec.variableName = 'v1';
      dto.specifications = [spec];

      const constructed = new AssemblyMemberItem(dto, [
        { id: '1', description: 'desc1', code: 'code1', takeoffUnit: 'ft' },
      ]);

      expect(constructed.itemId).toBe('1');
      expect(constructed.costLibraryItemDescription).toBe('desc1');
      expect(constructed.costLibraryItemCode).toBe('code1');
      expect(constructed.costLibraryItemUnit).toBe('ft');
      expect(constructed.specifications).toEqual([spec]);
    });

    it('should set empty code and description when dto item id is not found in costLibraryItems', () => {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = '99';
      dto.specifications = [];

      const constructed = new AssemblyMemberItem(dto, [
        { id: '1', description: 'desc1', code: 'code1', takeoffUnit: 'ft' },
      ]);

      expect(constructed.itemId).toBe('99');
      expect(constructed.costLibraryItemCode).toBe('');
      expect(constructed.costLibraryItemDescription).toBe('');
      expect(constructed.costLibraryItemUnit).toBe('');
    });
  });

  describe('clone', () => {
    it('should clone', () => {
      let memberItem = new AssemblyMemberItem();

      memberItem.id = 'id1';
      memberItem.itemId = 'itemId1';
      memberItem.costLibraryItemCode = 'costLibraryItemCode1';
      memberItem.costLibraryItemDescription = 'costLibraryItemDescription1';
      memberItem.costLibraryItemUnit = 'costLibraryItemUnit1';
      memberItem.specifications = [new AssemblyMemberItemSpecification()];

      let cloned = memberItem.clone();

      expect(cloned.id).toBe(memberItem.id);
      expect(cloned.itemId).toBe(memberItem.itemId);
      expect(cloned.costLibraryItemCode).toBe(memberItem.costLibraryItemCode);
      expect(cloned.costLibraryItemDescription).toBe(memberItem.costLibraryItemDescription);
      expect(cloned.costLibraryItemUnit).toBe(memberItem.costLibraryItemUnit);

      expect(cloned.specifications.length).toBe(1);
    });
  });

  describe('title', () => {
    it('should return a title', () => {
      subject.costLibraryItemCode = 'code';
      subject.costLibraryItemDescription = 'desc';
      expect(subject.title).toBe('code desc');
    });
  });

  describe('loadFromDto', () => {
    it('should set itemId and empty code/description when item is not found in costLibraryItems', () => {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = '1';
      dto.specifications = [];

      subject.loadFromDto(dto, []);

      expect(subject.itemId).toBe('1');
      expect(subject.costLibraryItemCode).toBe('');
      expect(subject.costLibraryItemDescription).toBe('');
      expect(subject.costLibraryItemUnit).toBe('');
      expect(subject.specifications).toEqual([]);
    });

    it('should set code and description when matching item is found in costLibraryItems', () => {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = '1';
      const spec = new AssemblyMemberItemSpecification();
      spec.variableName = 'pressure';
      spec.choiceCode = 42;
      dto.specifications = [spec];

      subject.loadFromDto(dto, [{ id: '1', description: 'desc1', code: 'code1', takeoffUnit: 'ft' }]);

      expect(subject.itemId).toBe('1');
      expect(subject.costLibraryItemDescription).toBe('desc1');
      expect(subject.costLibraryItemCode).toBe('code1');
      expect(subject.costLibraryItemUnit).toBe('ft');
      expect(subject.specifications).toEqual([spec]);
    });

    it('should set empty code and description when costLibraryItems is null', () => {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = '5';
      dto.specifications = [];

      subject.loadFromDto(dto, null);

      expect(subject.itemId).toBe('5');
      expect(subject.costLibraryItemCode).toBe('');
      expect(subject.costLibraryItemDescription).toBe('');
    });

    it('should default specifications to empty array when dto specifications is null', () => {
      const dto = new AssemblyMemberItemDto();
      dto.itemId = '1';
      dto.specifications = null;

      subject.loadFromDto(dto, []);

      expect(subject.specifications).toEqual([]);
    });
  });

  describe('toDto', () => {
    it('should map itemId and specifications to dto', () => {
      const spec = new AssemblyMemberItemSpecification();
      spec.variableName = 'flow';
      spec.choiceCode = 7;
      spec.choiceName = 'high';

      subject.itemId = '1';
      subject.specifications = [spec];

      const dto = subject.toDto();

      expect(dto.itemId).toBe('1');
      expect(dto.specifications).toEqual([spec]);
      expect(dto).toBeInstanceOf(AssemblyMemberItemDto);
    });

    it('should produce dto with empty specifications when none are set', () => {
      subject.itemId = '2';
      subject.specifications = [];

      const dto = subject.toDto();

      expect(dto.itemId).toBe('2');
      expect(dto.specifications).toEqual([]);
    });
  });
});

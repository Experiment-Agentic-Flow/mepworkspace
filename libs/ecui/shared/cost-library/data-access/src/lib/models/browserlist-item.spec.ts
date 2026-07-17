import { AssemblyDto } from './assembly';
import { CostDto } from './dto/costlibraries/cost';
import { ItemDto } from './dto/costlibraries/item';
import { BrowserListItem } from './browserlist-item';

describe('BrowserListItem', () => {
  describe('createFromItemDto', () => {
    it('should create BrowserListItem from item dto when item dto has values', () => {
      const costDto = new CostDto();
      costDto.code = '007';
      costDto.costTypeId = '1';
      costDto.costCenterId = '1';
      costDto.jobCostCategoryId = '1';

      const itemDto = new ItemDto();
      itemDto.code = 'abc';
      itemDto.description = 'item';
      itemDto.partNumber = '#7';
      itemDto.id = 'a';
      itemDto.costs = {};
      itemDto.costs['costTypeCode'] = costDto;
      itemDto.takeoffUnit = 'sqft';
      itemDto.workBreakDownIds = { test: '1' };

      let bli = BrowserListItem.createFromItemDto(itemDto, 'center');
      expect(bli.description).toBe(itemDto.description);
      expect(bli.unit).toBe(itemDto.takeoffUnit);
      expect(bli.code).toBe(itemDto.code);
      expect(bli.partNumber).toBe(itemDto.partNumber);
      expect(bli.id).toBe(itemDto.id);
      expect(bli.workBreakDownIds['test']).toBe('1');
      expect(bli.costCenterId).toBe('center');
      expect(bli.keyFieldDisplayValue).toBe(itemDto.code);

      expect(bli.isItem).toBe(true);
      expect(bli.isAssembly).toBe(false);
      expect(bli.isWbsItemHeader).toBe(false);
    });
  });

  describe('createFromAssemblyDto', () => {
    it('should create BrowserListItem from assembly dto when assembly dto has values', () => {
      const assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = { test: '1' };
      assemblyDto.partNumber = '#6';

      let bli = BrowserListItem.createFromAssemblyDto(assemblyDto, 'center');
      expect(bli.description).toBe(assemblyDto.description);
      expect(bli.unit).toBe(assemblyDto.unit);
      expect(bli.code).toBe(assemblyDto.code);
      expect(bli.partNumber).toBe(assemblyDto.partNumber);
      expect(bli.id).toBe(assemblyDto.id);
      expect(bli.workBreakDownIds['test']).toBe('1');
      expect(bli.costCenterId).toBe('center');
      expect(bli.keyFieldDisplayValue).toBe(assemblyDto.code);

      expect(bli.isItem).toBe(false);
      expect(bli.isAssembly).toBe(true);
      expect(bli.isWbsItemHeader).toBe(false);
    });
  });

  describe('createFromWbsItemDto', () => {
    it('should create BrowserListItem from WbsItemDto when Wbs item data is provided', () => {
      const wbsItemDto = {} as { code: string; name: string; id: string };
      wbsItemDto.code = 'code1';
      wbsItemDto.name = 'name1';
      wbsItemDto.id = 'b';

      let bli = BrowserListItem.createFromWbsItemDto(wbsItemDto);
      expect(bli.description).toBe('code1 - name1');
      expect(bli.id).toBe('b');
      expect(bli.unit).toBe('');

      expect(bli.isItem).toBe(false);
      expect(bli.isAssembly).toBe(false);
      expect(bli.isWbsItemHeader).toBe(true);
    });

    it('should return only code as description when Wbs item has no name', () => {
      const wbsItemDto = { code: 'CODE1', name: '', id: 'c' } as { code: string; name: string; id: string };

      const bli = BrowserListItem.createFromWbsItemDto(wbsItemDto);

      expect(bli.description).toBe('CODE1');
      expect(bli.isWbsItemHeader).toBe(true);
    });

    it('should return only name as description when Wbs item has no code', () => {
      const wbsItemDto = { code: '', name: 'My WBS', id: 'd' } as { code: string; name: string; id: string };

      const bli = BrowserListItem.createFromWbsItemDto(wbsItemDto);

      expect(bli.description).toBe('My WBS');
      expect(bli.isWbsItemHeader).toBe(true);
    });
  });

  describe('general', () => {
    it('should read and write BrowserListItem state when properties are mutated', () => {
      const itemDto = new ItemDto();
      const assemblyDto = new AssemblyDto();
      const bliItem = BrowserListItem.createFromItemDto(itemDto, '');
      const bliAssembly = BrowserListItem.createFromAssemblyDto(assemblyDto, '');

      bliItem.description = 'description 1';
      expect(bliItem.description).toBe('description 1');

      bliItem.id = 'id 1';
      expect(bliItem.id).toBe('id 1');

      bliItem.id = undefined;
      expect(bliItem.id).toBe('');

      bliItem.code = 'code 1';
      expect(bliItem.code).toBe('code 1');
      expect(itemDto.code).toBe('code 1');

      bliAssembly.code = 'code 1';
      expect(bliAssembly.code).toBe('code 1');
      expect(assemblyDto.code).toBe('code 1');

      expect(bliItem.keyFieldDisplayValue).toBe('code 1');

      bliItem.workBreakDownIds = { test: 'id 1' };
      expect(bliItem.workBreakDownIds).toEqual({ test: 'id 1' });
      expect(itemDto.workBreakDownIds).toEqual({ test: 'id 1' });

      bliAssembly.workBreakDownIds = { test: 'id 1' };
      expect(bliAssembly.workBreakDownIds).toEqual({ test: 'id 1' });
      expect(assemblyDto.workBreakDownIds).toEqual({ test: 'id 1' });

      const costDto = new CostDto();
      bliItem.costItemsByCode = { test: costDto };
      expect(bliItem.costItemsByCode).toEqual({ test: costDto });
      expect(itemDto.costs).toEqual({ test: costDto });

      bliAssembly.costItemsByCode = { test: costDto };
      expect(bliAssembly.costItemsByCode).toEqual({});
    });

    it('should display title', () => {
      const bli = new BrowserListItem();

      expect(bli.title).toBe('');

      bli.code = 'code';
      expect(bli.title).toBe('code');

      bli.description = 'descrip';
      expect(bli.title).toBe('code' + BrowserListItem.itemOrAssemblySeparator + 'descrip');

      bli.code = '';
      expect(bli.title).toBe('descrip');
    });
  });
});

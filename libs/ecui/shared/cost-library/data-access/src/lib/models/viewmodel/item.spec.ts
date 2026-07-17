import { Item } from './item';
import { ItemDto } from '../dto/costlibraries/item';
import { CostDto } from '../dto/costlibraries/cost';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostCenter as CostCenterVM } from './costcenter';
import { WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Cost } from './cost';

describe('Item', () => {
  let costType: CostTypeVM;
  let costCenter: CostCenterVM;
  let systemCostTypes: CostTypeVM[];
  let costCenters: CostCenterVM[];

  beforeEach(() => {
    jest.resetAllMocks();
    costType = { id: 'ct-1', code: 'LAB' } as unknown as CostTypeVM;
    costCenter = { id: 'cc-1' } as unknown as CostCenterVM;
    systemCostTypes = [costType];
    costCenters = [costCenter];
  });

  describe('fromDto', () => {
    it('should map all scalar dto fields when called with a fully populated dto', () => {
      const dto = new ItemDto();
      dto.id = 'item-1';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM';
      dto.description = 'Test item';
      dto.takeoffUnit = 'EA';
      dto.keyQuantityType = 'KQT';
      dto.partNumber = 'PN-42';
      dto.priceCode = 'PC-7';
      dto.note = 'A note';
      dto.memo = 'A memo';
      dto.imageId = 'img-1';
      dto.imageName = 'img.png';
      dto.isAssemblyHeader = true;
      dto.formulaId = 'formula-1';
      dto.isDeleted = false;
      dto.isTaxable = true;
      dto.costs = {};

      const item = Item.fromDto(dto, [], [], systemCostTypes, costCenters);

      expect(item.id).toBe('item-1');
      expect(item.libraryId).toBe('lib-1');
      expect(item.code).toBe('ITEM');
      expect(item.description).toBe('Test item');
      expect(item.takeoffUnit).toBe('EA');
      expect(item.keyQuantityType).toBe('KQT');
      expect(item.partNumber).toBe('PN-42');
      expect(item.priceCode).toBe('PC-7');
      expect(item.note).toBe('A note');
      expect(item.memo).toBe('A memo');
      expect(item.imageId).toBe('img-1');
      expect(item.imageName).toBe('img.png');
      expect(item.isAssemblyHeader).toBe(true);
      expect(item.formulaId).toBe('formula-1');
      expect(item.isDeleted).toBe(false);
      expect(item.isTaxable).toBe(true);
    });

    it('should map cost type and cost center references when cost dto has valid ids', () => {
      const costDto = new CostDto();
      costDto.costTypeId = 'ct-1';
      costDto.costCenterId = 'cc-1';
      costDto.unitCost = 10;

      const dto = new ItemDto();
      dto.id = 'item-1';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM';
      dto.description = 'Test item';
      dto.costs = { LAB: costDto };

      const item = Item.fromDto(dto, [], [], systemCostTypes, costCenters);

      expect(item.costItemsByCode['LAB']).toBeDefined();
      expect(item.costItemsByCode['LAB'].costType).toBe(costType);
      expect(item.costItemsByCode['LAB'].costType?.id).toBe('ct-1');
      expect(item.costItemsByCode['LAB'].costCenter).toBe(costCenter);
      expect(item.costItemsByCode['LAB'].costCenter?.id).toBe('cc-1');
      expect(item.costItemsByCode['LAB'].unitCost).toBe(10);
    });

    it('should skip cost entries when costTypeId is empty', () => {
      const costDto = new CostDto();
      costDto.costTypeId = '';
      costDto.unitCost = 5;

      const dto = new ItemDto();
      dto.id = 'item-2';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM2';
      dto.description = 'Test item 2';
      dto.costs = { LAB: costDto };

      const item = Item.fromDto(dto, [], [], systemCostTypes, costCenters);

      expect(item.costItemsByCode['LAB']).toBeUndefined();
      expect(Object.keys(item.costItemsByCode).length).toBe(0);
    });

    it('should preserve the cost type key with cost center suffix when key starts with cost type code (MEPTW-3427)', () => {
      const equipCostType = { id: 'ct-2', code: 'Equipment' } as unknown as CostTypeVM;
      const costDto = new CostDto();
      costDto.costTypeId = 'ct-2';
      costDto.unitCost = 20;

      const dto = new ItemDto();
      dto.id = 'item-3';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM3';
      dto.description = 'Test item 3';
      // key includes cost center suffix — startsWith check means key is NOT remapped
      dto.costs = { 'Equipment@East': costDto };

      const item = Item.fromDto(dto, [], [], [equipCostType], costCenters);

      expect(item.costItemsByCode['Equipment@East']).toBeDefined();
      expect(item.costItemsByCode['Equipment@East'].costType).toBe(equipCostType);
    });

    it('should remap cost key to cost type code when key does not start with cost type code', () => {
      const labCostType = { id: 'ct-1', code: 'LAB' } as unknown as CostTypeVM;
      const costDto = new CostDto();
      costDto.costTypeId = 'ct-1';
      costDto.unitCost = 30;

      const dto = new ItemDto();
      dto.id = 'item-3b';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM3B';
      dto.description = 'Test item 3b';
      // key is entirely wrong — doesn't start with 'LAB'
      dto.costs = { 'WRONG_KEY': costDto };

      const item = Item.fromDto(dto, [], [], [labCostType], costCenters);

      expect(item.costItemsByCode['LAB']).toBeDefined();
      expect(item.costItemsByCode['LAB'].costType).toBe(labCostType);
      expect(item.costItemsByCode['WRONG_KEY']).toBeUndefined();
    });

    it('should fallback and use cost type found by code when cost type lookup by id fails', () => {
      const costDto = new CostDto();
      costDto.costTypeId = 'unknown-id';
      costDto.unitCost = 15;

      const dto = new ItemDto();
      dto.id = 'item-4';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM4';
      dto.description = 'Test item 4';
      dto.costs = { LAB: costDto };

      const item = Item.fromDto(dto, [], [], systemCostTypes, costCenters);

      // id lookup fails but code fallback succeeds: costType.code === 'LAB' === key
      expect(item.costItemsByCode['LAB']).toBeDefined();
      expect(item.costItemsByCode['LAB'].costType).toBe(costType);
    });

    it('should produce empty costItemsByCode when dto has no costs', () => {
      const dto = new ItemDto();
      dto.id = 'item-5';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM5';
      dto.description = 'Test item 5';
      dto.costs = undefined;

      const item = Item.fromDto(dto, [], [], systemCostTypes, costCenters);

      expect(item.costItemsByCode).toEqual({});
    });

    it('should map wbs items from new-style workBreakDownIds keys when they contain a hash', () => {
      const wbsItem = { id: 'wbs-1' } as unknown as WbsItem;
      const dto = new ItemDto();
      dto.id = 'item-6';
      dto.libraryId = 'lib-1';
      dto.code = 'ITEM6';
      dto.description = 'Test item 6';
      dto.costs = {};
      dto.workBreakDownIds = { 'TYPE#extra': 'wbs-1' };

      const item = Item.fromDto(dto, [], [wbsItem], systemCostTypes, costCenters);

      expect(item.wbsItemsByCode['TYPE#extra']).toBe(wbsItem);
    });
  });

  describe('isNewRow', () => {
    it('should return true when code is undefined', () => {
      const item = new Item();
      item.code = undefined;

      expect(item.isNewRow).toBe(true);
    });

    it('should return false when code is defined', () => {
      const item = new Item();
      item.code = 'ITEM';

      expect(item.isNewRow).toBe(false);
    });
  });

  describe('assignWbsItemByWbsTypeCode', () => {
    it('should assign a wbs item and make it retrievable when a valid wbs item is provided', () => {
      const item = new Item();
      item.wbsItemsByCode = {};
      const wbs = { id: 'w1' } as unknown as WbsItem;

      item.assignWbsItemByWbsTypeCode('TYPE', wbs);

      expect(item.getWbsItemByWbsTypeCode('TYPE')).toBe(wbs);
      expect(item.hasWbsItemByWbsTypeCode('TYPE')).toBe(true);
    });

    it('should remove a wbs item and report absence when undefined is passed', () => {
      const item = new Item();
      item.wbsItemsByCode = {};
      const wbs = { id: 'w1' } as unknown as WbsItem;
      item.assignWbsItemByWbsTypeCode('TYPE', wbs);

      item.assignWbsItemByWbsTypeCode('TYPE', undefined as unknown as WbsItem);

      expect(item.getWbsItemByWbsTypeCode('TYPE')).toBeUndefined();
      expect(item.hasWbsItemByWbsTypeCode('TYPE')).toBe(false);
    });
  });

  describe('getWbsItemByWbsTypeCode', () => {
    it('should return undefined when wbsItemsByCode is not initialized', () => {
      const item = new Item();
      item.wbsItemsByCode = undefined;

      expect(item.getWbsItemByWbsTypeCode('TYPE')).toBeUndefined();
    });
  });

  describe('hasWbsItemByWbsTypeCode', () => {
    it('should return false when wbsItemsByCode is not initialized', () => {
      const item = new Item();
      item.wbsItemsByCode = undefined;

      expect(item.hasWbsItemByWbsTypeCode('TYPE')).toBe(false);
    });
  });

  describe('costItemsByCode', () => {
    it('should reflect costs when set via costItemsByCode setter', () => {
      const item = new Item();
      const costVM = { costType, unitCost: 99 } as any;
      item.costItemsByCode = { LAB: costVM };

      expect(item.costs['LAB']).toBe(costVM);
      expect(item.costItemsByCode['LAB']).toBe(costVM);
    });
  });

  describe('toDto', () => {
    it('should map all scalar fields and cost items and wbs items when called with a fully populated dto', () => {
      const item = new Item();
      item.id = 'item-1';
      item.libraryId = 'lib-1';
      item.code = 'ITEM';
      item.description = 'Test item';
      item.takeoffUnit = 'EA';
      item.keyQuantityType = 'KQT';
      item.partNumber = 'PN-42';
      item.priceCode = 'PC-7';
      item.note = 'A note';
      item.memo = 'A memo';
      item.imageId = 'img-1';
      item.imageName = 'img.png';
      item.isAssemblyHeader = true;
      item.formulaId = 'formula-1';
      item.isDeleted = false;
      item.isTaxable = true;
      
      const costItem = new Cost();
      costItem.code = 'labor';
      costItem.conversion = 2;

      item.costs = { labor: costItem, other: undefined };

      const wbsItem = new WbsItem();
      wbsItem.id = 'wbsId';
      wbsItem.code = '0001';
      wbsItem.name = 'Wbs Item';

      item.wbsItemsByCode = { location: wbsItem, missing: undefined };

      const itemDto = item.toDto();

      expect(itemDto.id).toBe('item-1');
      expect(itemDto.libraryId).toBe('lib-1');
      expect(itemDto.code).toBe('ITEM');
      expect(itemDto.description).toBe('Test item');
      expect(itemDto.takeoffUnit).toBe('EA');
      expect(itemDto.keyQuantityType).toBe('KQT');
      expect(itemDto.partNumber).toBe('PN-42');
      expect(itemDto.priceCode).toBe('PC-7');
      expect(itemDto.note).toBe('A note');
      expect(itemDto.memo).toBe('A memo');
      expect(itemDto.imageId).toBe('img-1');
      expect(itemDto.imageName).toBe('img.png');
      expect(itemDto.isAssemblyHeader).toBe(true);
      expect(itemDto.formulaId).toBe('formula-1');
      expect(itemDto.isDeleted).toBe(false);
      expect(itemDto.isTaxable).toBe(true);

      expect(itemDto.costs.labor).toBeDefined();      
      expect(itemDto.costs.labor.code).toBe('labor');
      expect(itemDto.costs.labor.conversion).toBe(2);
      expect(itemDto.costs.other).toBeUndefined();      

      expect(itemDto.workBreakDownIds.location).toBe('wbsId');      
      expect(itemDto.workBreakDownIds.missing).toBeUndefined();      
    });
  });

  describe('cleanupItemDto', () => {
    it('should remove any costItems with no costTypeId', () => {
      const dto = new ItemDto();
      dto.id = 'item-1';

      const costItem1 = new CostDto ();
      costItem1.costTypeId = 'id1';
      costItem1.code = 'labor';
      costItem1.conversion = 2;

      const costItem2 = new CostDto ();
      costItem2.costTypeId = '';
      costItem2.code = 'other';
      costItem2.conversion = 2;

      dto.costs = { labor: costItem1, other: costItem2 };

      Item.cleanupItemDto(dto);

      expect(dto.costs.labor).toBeDefined();
      expect(dto.costs.other).toBeUndefined();
    });
  });
});

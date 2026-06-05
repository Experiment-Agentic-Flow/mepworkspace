import { WbsHierarchyDto } from "../dto/wbshierarchy";
import { WbsItemDto } from "../dto/wbsitem";
import { WbsTypeClients, WbsTypeDto } from "../dto/wbstype";
import { WbsHierarchy, WbsItem, WbsType } from "./wbs-hierarchy";

describe('WbsItem', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with undefined fields when no dto is provided', () => {
      const wbsItem = new WbsItem();
      expect(wbsItem.id).toBeUndefined();
      expect(wbsItem.code).toBeUndefined();
      expect(wbsItem.name).toBe('');
    });

    it('should initialize all fields from dto when dto is provided', () => {
      const wbsItemDto = new WbsItemDto();
      wbsItemDto.id = '1';
      wbsItemDto.code = 'code1';
      wbsItemDto.name = 'name1';

      const wbsItem = new WbsItem(wbsItemDto);
      expect(wbsItem.id).toBe('1');
      expect(wbsItem.code).toBe('code1');
      expect(wbsItem.name).toBe('name1');
    });
  });

  describe('getTitle', () => {
    it('should return formatted title for all code and name combinations', () => {
      const wbsItemDto = new WbsItemDto();
      wbsItemDto.id = '1';

      wbsItemDto.code = 'code1';
      wbsItemDto.name = 'name1';
      let wbsItem = new WbsItem(wbsItemDto);
      expect(wbsItem.title).toBe('code1 name1');

      wbsItemDto.code = 'code1';
      wbsItemDto.name = '';
      wbsItem = new WbsItem(wbsItemDto);
      expect(wbsItem.title).toBe('code1');

      wbsItemDto.code = '';
      wbsItemDto.name = 'name1';
      wbsItem = new WbsItem(wbsItemDto);
      expect(wbsItem.title).toBe('name1');

      const emptyDto = new WbsItemDto();
      wbsItem = new WbsItem(emptyDto);
      wbsItem.unassignedName = '(none)';
      expect(wbsItem.title).toBe('(none)');

      expect(WbsItem.getTitle('1', undefined)).toBe('1');
      expect(WbsItem.getTitle('1', undefined, '/')).toBe('1');
      expect(WbsItem.getTitle(undefined, '2', '/')).toBe('2');
      expect(WbsItem.getTitle('1', '2', '/')).toBe('1/2');
      expect(WbsItem.getTitle('1', '2', '')).toBe('1 2');
    });
  });

  describe('general', () => {
    it('should sync parentWbsItemId to dto when parentWbsItem is set', () => {
      const wbsItem = new WbsItem(new WbsItemDto());
      const parentItem = new WbsItem();
      parentItem.id = 'parent1';

      wbsItem.parentWbsItem = parentItem;

      expect(wbsItem.parentWbsItem).toBe(parentItem);
      expect(wbsItem.parentWbsItemId).toBe('parent1');
      expect(wbsItem.wbsItemDto.parentWorkBreakDownId).toBe('parent1');
    });

    it('should sync wbsTypeId and rootWorkBreakDownTypeId to dto when wbsType is set', () => {
      const wbsItem = new WbsItem(new WbsItemDto());
      const wbsType = new WbsType();
      wbsType.id = 'type1';
      wbsType.rootWorkBreakDownTypeId = 'root1';

      wbsItem.wbsType = wbsType;

      expect(wbsItem.wbsType).toBe(wbsType);
      expect(wbsItem.wbsTypeId).toBe('type1');
      expect(wbsItem.wbsItemDto.workBreakDownTypeId).toBe('type1');
      expect(wbsItem.wbsItemDto.rootWorkBreakDownTypeId).toBe('root1');
    });

    it('should get/set scalar properties correctly', () => {
      const wbsItem = new WbsItem(new WbsItemDto());

      wbsItem.id = 'id1';
      expect(wbsItem.id).toBe('id1');
      wbsItem.libraryId = 'l1';
      expect(wbsItem.libraryId).toBe('l1');
      wbsItem.code = 'c1';
      expect(wbsItem.code).toBe('c1');
      wbsItem.name = 'n1';
      expect(wbsItem.name).toBe('n1');
      wbsItem.keyQuantityType = 'k1';
      expect(wbsItem.keyQuantityType).toBe('k1');
      wbsItem.unit = 'u1';
      expect(wbsItem.unit).toBe('u1');
      wbsItem.lastModifiedBy = 'lmb1';
      expect(wbsItem.lastModifiedBy).toBe('lmb1');
      const date = new Date();
      wbsItem.lastModified = date;
      expect(wbsItem.lastModified.toUTCString()).toBe(date.toUTCString());
      wbsItem.rootWorkBreakDownTypeId = 'rwi1';
      expect(wbsItem.rootWorkBreakDownTypeId).toBe('rwi1');
    });
  });

  describe('toDto', () => {
    it('should map all scalar fields from WbsItem to WbsItemDto', () => {
      // Arrange: build a fully-connected hierarchy so wbsItem.wbsType.wbsHierarchy is valid
      const hierarchy = WbsHierarchy.createSimpleHierarchy('h1', 1);
      const wbsType = hierarchy.wbsTypes[0];
      const wbsItem = wbsType.wbsItems[0];
      wbsItem.id = 'item-id';
      wbsItem.code = 'ITEM_CODE';
      wbsItem.name = 'Item Name';
      wbsItem.keyQuantityType = 'kqt';
      wbsItem.unit = 'ea';

      // Act
      const dto = WbsItem.toDto(wbsItem);

      // Assert
      expect(dto.id).toBe('item-id');
      expect(dto.code).toBe('ITEM_CODE');
      expect(dto.name).toBe('Item Name');
      expect(dto.keyQuantityType).toBe('kqt');
      expect(dto.unit).toBe('ea');
      expect(dto.workBreakDownTypeId).toBe(wbsType.id);
      expect(dto.rootWorkBreakDownTypeId).toBe(hierarchy.id);
    });

    it('should set parentWorkBreakDownId from parentWbsItemId when a parent item exists', () => {
      // Arrange: create a hierarchy with 2 levels so we can set up parent/child items
      const hierarchy = WbsHierarchy.createSimpleHierarchy('h2', 2);
      const leafType = hierarchy.wbsTypes[hierarchy.wbsTypes.length - 1];
      const parentItem = leafType.wbsItems[0];
      parentItem.id = 'parent-id';

      const childItem = new WbsItem();
      childItem.id = 'child-id';
      childItem.name = 'child';
      childItem.code = 'CHILD';
      childItem.parentWbsItem = parentItem;
      childItem.wbsType = leafType;

      // Act
      const dto = WbsItem.toDto(childItem);

      // Assert
      expect(dto.parentWorkBreakDownId).toBe('parent-id');
      expect(dto.workBreakDownTypeId).toBe(leafType.id);
      expect(dto.rootWorkBreakDownTypeId).toBe(hierarchy.id);
    });

    it('should leave parentWorkBreakDownId undefined when item has no parent', () => {
      const hierarchy = WbsHierarchy.createSimpleHierarchy('h3', 1);
      const wbsType = hierarchy.wbsTypes[0];
      const wbsItem = wbsType.wbsItems[0];
      wbsItem.id = 'root-item';
      // no parentWbsItem set

      const dto = WbsItem.toDto(wbsItem);

      expect(dto.parentWorkBreakDownId).toBeUndefined();
    });
  });

  describe('buildHierarchy', () => {
    it('should link wbsItems to their matching wbsType and populate wbsType.wbsItems when buildHierarchy is called', () => {
      const wbsType = new WbsType();
      wbsType.id = 'wt1';

      const wbsItem = new WbsItem();
      wbsItem.id = 'wi1';
      wbsItem.wbsItemDto.workBreakDownTypeId = 'wt1';

      const wbsItem2 = new WbsItem();
      wbsItem2.id = 'wi2';
      wbsItem2.wbsItemDto.workBreakDownTypeId = 'wt1';
      wbsItem2.wbsItemDto.parentWorkBreakDownId = 'wi1';

      WbsItem.buildHierarchy([wbsType], [wbsItem, wbsItem2]);

      expect(wbsItem.wbsType).toBe(wbsType);
      expect(wbsItem2.wbsType).toBe(wbsType);
      expect(wbsType.wbsItems.length).toBe(2);
      expect(wbsType.wbsItems).toContain(wbsItem);
      expect(wbsType.wbsItems).toContain(wbsItem2);
      expect(wbsItem2.parentWbsItem).toBe(wbsItem);
    });
  });
});

describe('WbsType', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with undefined fields when no dto is provided', () => {
      const wbsType = new WbsType();
      expect(wbsType.id).toBeUndefined();
      expect(wbsType.name).toBeUndefined();
    });

    it('should initialize all fields from dto when dto is provided', () => {
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = '1';
      wbsTypeDto.name = 'name1';

      const wbsType = new WbsType(wbsTypeDto);
      expect(wbsType.id).toBe('1');
      expect(wbsType.name).toBe('name1');
    });
  });

  describe('general', () => {
    it('should return true for isHierarchyWbsType when type is a root hierarchy type', () => {
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = '1';
      wbsTypeDto.parentWorkBreakDownTypeId = '1';
      wbsTypeDto.rootWorkBreakDownTypeId = wbsTypeDto.id;

      expect(WbsTypeDto.isHierarchyWbsType(wbsTypeDto)).toBe(true);

      wbsTypeDto.parentWorkBreakDownTypeId = undefined;
      wbsTypeDto.rootWorkBreakDownTypeId = wbsTypeDto.id;
      expect(WbsTypeDto.isHierarchyWbsType(wbsTypeDto)).toBe(true);
    });

    it('should return false for isHierarchyWbsType when type is not a root hierarchy type', () => {
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = '1';
      wbsTypeDto.rootWorkBreakDownTypeId = 'other-id';
      wbsTypeDto.parentWorkBreakDownTypeId = 'some-parent';

      expect(WbsTypeDto.isHierarchyWbsType(wbsTypeDto)).toBe(false);
    });

    it('should sync rootWorkBreakDownTypeId to dto when wbsHierarchy is set', () => {
      const wbsType = new WbsType(new WbsTypeDto());
      const hierarchy = new WbsHierarchy();
      hierarchy.id = 'h1';

      wbsType.wbsHierarchy = hierarchy;

      expect(wbsType.wbsHierarchy).toBe(hierarchy);
      expect(wbsType.wbsTypeDto.rootWorkBreakDownTypeId).toBe('h1');
    });

    it('should get/set scalar properties correctly', () => {
      const wbsTypeDto = new WbsTypeDto();
      const wbsType = new WbsType(wbsTypeDto);

      wbsType.id = 'id1';
      expect(wbsType.id).toBe('id1');
      wbsType.code = 'c1';
      expect(wbsType.code).toBe('c1');
      wbsType.name = 'n1';
      expect(wbsType.name).toBe('n1');
      wbsType.order = 1;
      expect(wbsType.order).toBe(1);
      wbsType.createdBy = 'cb1';
      expect(wbsType.createdBy).toBe('cb1');
      wbsType.createdById = 'c1';
      expect(wbsType.createdById).toBe('c1');
      wbsType.lastModifiedBy = 'lmb1';
      expect(wbsType.lastModifiedBy).toBe('lmb1');
      wbsType.lastModifiedById = 'lmbid1';
      expect(wbsType.lastModifiedById).toBe('lmbid1');
      const date = new Date();
      wbsType.lastModified = date;
      expect(wbsType.lastModified.toUTCString()).toBe(date.toUTCString());
      wbsType.created = date;
      expect(wbsType.created.toUTCString()).toBe(date.toUTCString());
      wbsType.rootWorkBreakDownTypeId = 'rwi1';
      expect(wbsType.rootWorkBreakDownTypeId).toBe('rwi1');
      wbsType.parentWbsTypeId = 'p1';
      expect(wbsType.parentWbsTypeId).toBe('p1');
      wbsType.isJobCostCategory = true;
      expect(wbsType.isJobCostCategory).toBe(true);
      wbsType.isOnline = true;
      expect(wbsType.isOnline).toBe(true);
      wbsType.isDefault = true;
      expect(wbsType.isDefault).toBe(true);
      wbsType.wbsTypeClient = WbsTypeClients.estimate;
      expect(wbsType.wbsTypeClient).toBe(WbsTypeClients.estimate);
      wbsType.clientId = 'c1';
      expect(wbsType.clientId).toBe('c1');
      wbsType.wbsHierarchy = new WbsHierarchy();
      wbsType.wbsHierarchy.id = 'h1';
      expect(wbsType.wbsHierarchy.id).toBe('h1');
    });
  });
});

describe('WbsHierarchy', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with undefined fields and empty wbsTypes when no dto is provided', () => {
      const wbsHierarchy = new WbsHierarchy();
      expect(wbsHierarchy.id).toBeUndefined();
      expect(wbsHierarchy.wbsTypes).toEqual([]);
      expect(wbsHierarchy.isJobCostCategory).toBe(false);
    });

    it('should initialize all fields from dto when dto is provided', () => {
      const wbsHierarchyDto = new WbsTypeDto();
      wbsHierarchyDto.id = '1';
      wbsHierarchyDto.name = 'name1';

      const wbsHierarchy = new WbsHierarchy(wbsHierarchyDto);
      expect(wbsHierarchy.id).toBe('1');
      expect(wbsHierarchy.name).toBe('name1');
    });
  });

  describe('general', () => {
    it('should propagate isOnline to all wbsTypes when isOnline is set', () => {
      const wbsHierarchy = new WbsHierarchy(new WbsTypeDto());
      const wbsType1 = new WbsType();
      const wbsType2 = new WbsType();
      wbsHierarchy.wbsTypes = [wbsType1, wbsType2];

      wbsHierarchy.isOnline = true;

      expect(wbsHierarchy.isOnline).toBe(true);
      expect(wbsType1.isOnline).toBe(true);
      expect(wbsType2.isOnline).toBe(true);
    });

    it('should propagate isJobCostCategory to all wbsTypes when isJobCostCategory is set', () => {
      const wbsHierarchy = new WbsHierarchy(new WbsTypeDto());
      const wbsType1 = new WbsType();
      const wbsType2 = new WbsType();
      wbsHierarchy.wbsTypes = [wbsType1, wbsType2];

      wbsHierarchy.isJobCostCategory = true;

      expect(wbsHierarchy.isJobCostCategory).toBe(true);
      expect(wbsType1.isJobCostCategory).toBe(true);
      expect(wbsType2.isJobCostCategory).toBe(true);
    });

    it('should propagate isDefault to all wbsTypes when isDefault is set', () => {
      const wbsHierarchy = new WbsHierarchy(new WbsTypeDto());
      const wbsType1 = new WbsType();
      wbsHierarchy.wbsTypes = [wbsType1];

      wbsHierarchy.isDefault = true;

      expect(wbsHierarchy.isDefault).toBe(true);
      expect(wbsType1.isDefault).toBe(true);
    });

    it('should propagate wbsTypeClient and clientId to all wbsTypes when set', () => {
      const wbsHierarchy = new WbsHierarchy(new WbsTypeDto());
      const wbsType1 = new WbsType();
      wbsHierarchy.wbsTypes = [wbsType1];

      wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
      wbsHierarchy.clientId = 'client1';

      expect(wbsHierarchy.wbsTypeClient).toBe(WbsTypeClients.estimate);
      expect(wbsType1.wbsTypeClient).toBe(WbsTypeClients.estimate);
      expect(wbsHierarchy.clientId).toBe('client1');
      expect(wbsType1.clientId).toBe('client1');
    });

    it('should get/set scalar properties correctly', () => {
      const wbsHierarchyDto = new WbsTypeDto();
      const wbsHierarchy = new WbsHierarchy(wbsHierarchyDto);
      wbsHierarchy.wbsTypes = [new WbsType()];

      wbsHierarchy.id = 'id1';
      expect(wbsHierarchy.id).toBe('id1');
      wbsHierarchy.code = 'c1';
      expect(wbsHierarchy.code).toBe('c1');
      wbsHierarchy.name = 'n1';
      expect(wbsHierarchy.name).toBe('n1');
      wbsHierarchy.order = 1;
      expect(wbsHierarchy.order).toBe(1);
      wbsHierarchy.createdBy = 'cb1';
      expect(wbsHierarchy.createdBy).toBe('cb1');
      wbsHierarchy.createdById = 'c1';
      expect(wbsHierarchy.createdById).toBe('c1');
      wbsHierarchy.lastModifiedBy = 'lmb1';
      expect(wbsHierarchy.lastModifiedBy).toBe('lmb1');
      wbsHierarchy.lastModifiedById = 'lmbid1';
      expect(wbsHierarchy.lastModifiedById).toBe('lmbid1');
      const date = new Date();
      wbsHierarchy.lastModified = date;
      expect(wbsHierarchy.lastModified.toUTCString()).toBe(date.toUTCString());
      wbsHierarchy.created = date;
      expect(wbsHierarchy.created.toUTCString()).toBe(date.toUTCString());
      wbsHierarchy.rootWorkBreakDownTypeId = 'rwi1';
      expect(wbsHierarchy.rootWorkBreakDownTypeId).toBe('rwi1');
      wbsHierarchy.parentWbsTypeId = 'p1';
      expect(wbsHierarchy.parentWbsTypeId).toBe('p1');
    });
  });

  describe('fromDto', () => {
    it('should map all fields from WbsHierarchyDto including nested wbsTypes when fromDto is called', () => {
      const wbsHierarchyDto = new WbsHierarchyDto();

      wbsHierarchyDto.id = 'wbsHierarchy.id';
      wbsHierarchyDto.isOnline = true;
      wbsHierarchyDto.code = 'wbsHierarchy.code';
      wbsHierarchyDto.name = 'wbsHierarchy.name';
      wbsHierarchyDto.order = 2;
      wbsHierarchyDto.wbsTypeClient = WbsTypeClients.estimate;
      wbsHierarchyDto.clientId = 'wbsHierarchy.clientId';
      wbsHierarchyDto.isJobCostCategory = false;
      wbsHierarchyDto.createdBy = 'wbsHierarchy.createdBy';
      wbsHierarchyDto.lastModified = new Date();
      wbsHierarchyDto.wbsTypes = [{ id: 'wbsType.id', code: 'wbsType.code', name: 'wbsType.name' }];

      const wbsHierarchy = WbsHierarchy.fromDto(wbsHierarchyDto);

      expect(wbsHierarchy.id).toBe(wbsHierarchyDto.id);
      expect(wbsHierarchy.isOnline).toBe(wbsHierarchyDto.isOnline);
      expect(wbsHierarchy.code).toBe(wbsHierarchyDto.code);
      expect(wbsHierarchy.name).toBe(wbsHierarchyDto.name);
      expect(wbsHierarchy.order).toBe(wbsHierarchyDto.order);
      expect(wbsHierarchy.wbsTypeClient).toBe(wbsHierarchyDto.wbsTypeClient);
      expect(wbsHierarchy.clientId).toBe(wbsHierarchyDto.clientId);
      expect(wbsHierarchy.isJobCostCategory).toBe(wbsHierarchyDto.isJobCostCategory);
      expect(wbsHierarchy.createdBy).toBe(wbsHierarchyDto.createdBy);
      expect(wbsHierarchy.lastModified).toBe(wbsHierarchyDto.lastModified);
      expect(wbsHierarchy.wbsTypes.length).toBe(1);
      expect(wbsHierarchy.wbsTypes[0].id).toBe(wbsHierarchyDto.wbsTypes[0].id);
      expect(wbsHierarchy.wbsTypes[0].name).toBe(wbsHierarchyDto.wbsTypes[0].name);
      expect(wbsHierarchy.wbsTypes[0].code).toBe(wbsHierarchyDto.wbsTypes[0].code);
      expect(wbsHierarchy.wbsTypes[0].wbsHierarchy).toBe(wbsHierarchy);
    });
  });

  describe('toDto', () => {
    it('should map all fields to WbsHierarchyDto including nested wbsTypes when toDto is called', () => {
      const wbsHierarchy = new WbsHierarchy();

      wbsHierarchy.id = 'wbsHierarchy.id';
      wbsHierarchy.isOnline = true;
      wbsHierarchy.code = 'wbsHierarchy.code';
      wbsHierarchy.name = 'wbsHierarchy.name';
      wbsHierarchy.order = 2;
      wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
      wbsHierarchy.clientId = 'wbsHierarchy.clientId';
      wbsHierarchy.isJobCostCategory = false;
      wbsHierarchy.createdBy = 'wbsHierarchy.createdBy';
      wbsHierarchy.lastModified = new Date();
      wbsHierarchy.wbsTypes = [new WbsType()];
      wbsHierarchy.wbsTypes[0].id = 'wbsType.id';
      wbsHierarchy.wbsTypes[0].name = 'wbsType.name';
      wbsHierarchy.wbsTypes[0].code = 'wbsType.code';

      const wbsHierarchyDto = WbsHierarchy.toDto(wbsHierarchy);

      expect(wbsHierarchyDto.id).toBe(wbsHierarchy.id);
      expect(wbsHierarchyDto.isOnline).toBe(wbsHierarchy.isOnline);
      expect(wbsHierarchyDto.code).toBe(wbsHierarchy.code);
      expect(wbsHierarchyDto.name).toBe(wbsHierarchy.name);
      expect(wbsHierarchyDto.order).toBe(wbsHierarchy.order);
      expect(wbsHierarchyDto.wbsTypeClient).toBe(wbsHierarchy.wbsTypeClient);
      expect(wbsHierarchyDto.clientId).toBe(wbsHierarchy.clientId);
      expect(wbsHierarchyDto.isJobCostCategory).toBe(wbsHierarchy.isJobCostCategory);
      expect(wbsHierarchyDto.createdBy).toBe(wbsHierarchy.createdBy);
      expect(wbsHierarchyDto.lastModified).toBe(wbsHierarchy.lastModified);
      expect(wbsHierarchyDto.wbsTypes.length).toBe(1);
      expect(wbsHierarchyDto.wbsTypes[0].id).toBe(wbsHierarchy.wbsTypes[0].id);
      expect(wbsHierarchyDto.wbsTypes[0].name).toBe(wbsHierarchy.wbsTypes[0].name);
      expect(wbsHierarchyDto.wbsTypes[0].code).toBe(wbsHierarchy.wbsTypes[0].code);
    });
  });

  describe('matchesAnyId', () => {
    it('should return true when id matches the hierarchy id or any wbsType id and false otherwise', () => {
      const wbsHierarchyDto = new WbsTypeDto();
      wbsHierarchyDto.id = 'wh1';

      const wbsHierarchy = new WbsHierarchy(wbsHierarchyDto);
      wbsHierarchy.wbsTypes = [new WbsType()];
      wbsHierarchy.wbsTypes[0].id = 'wt1';

      expect(wbsHierarchy.matchesAnyId('wh1')).toBe(true);
      expect(wbsHierarchy.matchesAnyId('wt1')).toBe(true);
      expect(wbsHierarchy.matchesAnyId('xyz')).toBe(false);
    });
  });

  describe('getHierarchiesFromWbsTypeDtos', () => {
    it('should build hierarchies with correct wbsTypes when given a set of WbsTypeDtos', () => {
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = 'wt_hier';
      wbsTypeDto.code = 'code1_hier';
      wbsTypeDto.rootWorkBreakDownTypeId = 'wt_hier';

      const wbsTypeDto1 = new WbsTypeDto();
      wbsTypeDto1.id = 'wt1';
      wbsTypeDto1.code = 'code1';
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';
      wbsTypeDto1.rootWorkBreakDownTypeId = 'wt_hier';

      const wbsTypeDto2 = new WbsTypeDto();
      wbsTypeDto2.id = 'wt2';
      wbsTypeDto2.code = 'code2';
      wbsTypeDto2.rootWorkBreakDownTypeId = 'wt_hier';
      wbsTypeDto2.parentWorkBreakDownTypeId = 'wt1';

      let result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2]);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('wt_hier');
      expect(result[0].wbsTypes.length).toBe(2);

      // this gets changed by getHierarchiesFromWbsTypeDtos, restore
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';

      result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2], ['wt_hier']);
      expect(result[0].wbsTypes.length).toBe(2);

      // this gets changed by getHierarchiesFromWbsTypeDtos, restore
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';

      result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2], ['wt_hier_no']);
      expect(result.length).toBe(0);
    });

    it('should force isOnline to true when wbsTypeClient is estimate and isOnline is false', () => {
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = 'wt_hier';
      wbsTypeDto.code = 'code1_hier';
      wbsTypeDto.rootWorkBreakDownTypeId = 'wt_hier';
      wbsTypeDto.wbsTypeClient = WbsTypeClients.estimate;
      wbsTypeDto.clientId = 'client1';
      wbsTypeDto.isOnline = false;

      const wbsTypeDto1 = new WbsTypeDto();
      wbsTypeDto1.id = 'wt1';
      wbsTypeDto1.code = 'code1';
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';
      wbsTypeDto1.rootWorkBreakDownTypeId = 'wt_hier';

      const result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1]);
      expect(result[0].isOnline).toBe(true);
      expect(result[0].wbsTypeClient).toBe(WbsTypeClients.estimate);
      expect(result[0].clientId).toBe('client1');
    });
  });

  describe('createSimpleHierarchy', () => {
    it('should create a hierarchy with correct name, code, id, and wbsTypes when createSimpleHierarchy is called', () => {
      const result = WbsHierarchy.createSimpleHierarchy('hello');
      expect(result.wbsTypes.length).toBe(1);
      expect(result.name).toBe('hello');
      expect(result.id).toBe('hello');
      expect(result.code).toBe('hello');
      expect(result.isOnline).toBe(true);
      expect(result.isJobCostCategory).toBe(false);
      expect(result.wbsTypes[0].name).toBe('hello Level 1');
      expect(result.wbsTypes[0].code).toBe('hello#1');
      expect(result.wbsTypes[0].rootWorkBreakDownTypeId).toBe('hello');
    });

    it('should set wbsTypeClient to estimate and assign clientId when estimateTypeClientId is provided', () => {
      const result = WbsHierarchy.createSimpleHierarchy('hello', 2, 'clientid');
      expect(result.wbsTypeClient).toBe(WbsTypeClients.estimate);
      expect(result.clientId).toBe('clientid');
      expect(result.wbsTypes.length).toBe(2);
      expect(result.wbsTypes[0].wbsTypeClient).toBe(WbsTypeClients.estimate);
      expect(result.wbsTypes[1].parentWbsTypeId).toBe(result.wbsTypes[0].id);
    });
  });

  describe('ensureWbsTypeOrder', () => {
    it('should reorder wbsTypes so the hierarchy root is first and each child follows its parent', () => {
      const result = WbsHierarchy.createSimpleHierarchy('simple', 3);
      const wbsTypes: WbsTypeDto[] = [];

      // set up like it would come in from service
      result.wbsTypes[0].wbsTypeDto.parentWorkBreakDownTypeId = result.wbsHierarchyTypeDto.id;

      // make a scrambled order
      wbsTypes.push(result.wbsTypes[0].wbsTypeDto);
      wbsTypes.push(result.wbsTypes[2].wbsTypeDto);
      wbsTypes.push(result.wbsHierarchyTypeDto);
      wbsTypes.push(result.wbsTypes[1].wbsTypeDto);

      const reordered = WbsHierarchy.ensureWbsTypeOrder(wbsTypes);
      expect(WbsTypeDto.isHierarchyWbsType(reordered[0])).toBe(true);
      expect(reordered[1].parentWorkBreakDownTypeId).toBe(reordered[0].id);
      expect(reordered[2].parentWorkBreakDownTypeId).toBe(reordered[1].id);
      expect(reordered[3].parentWorkBreakDownTypeId).toBe(reordered[2].id);
    });
  });
});

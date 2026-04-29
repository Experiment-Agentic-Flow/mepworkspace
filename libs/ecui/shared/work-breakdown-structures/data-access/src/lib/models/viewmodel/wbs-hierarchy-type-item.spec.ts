import { WbsHierarchyDto } from "../dto/wbshierarchy";
import { WbsItemDto } from "../dto/wbsitem";
import { WbsTypeClients, WbsTypeDto } from "../dto/wbstype";
import { WbsHierarchy, WbsItem, WbsType } from "./wbs-hierarchy-type-item";

describe('WbsItem', () => {
  let subject: WbsItem;

  beforeEach(() => {
    subject = new WbsItem();
  });

  describe('constructor', () => {
    it('should create', () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id = '1';
      wbsItemDto.code = 'code1';
      wbsItemDto.name = 'name1';

      let wbsItem = new WbsItem();
      expect(wbsItem.id).toBeUndefined();

      wbsItem = new WbsItem(wbsItemDto);
      expect(wbsItem.id).toBe('1');
    });
  });

  describe('getTitle', () => {
    it('should getTitle', () => {
      let wbsItemDto = new WbsItemDto();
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

      wbsItemDto = new WbsItemDto();

      wbsItem = new WbsItem(wbsItemDto);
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
    it('should get/set', () => {
      let wbsItemDto = new WbsItemDto();

      let wbsItem = new WbsItem(wbsItemDto);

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
      let date = new Date();
      wbsItem.lastModified = date;
      expect(wbsItem.lastModified.toUTCString()).toBe(date.toUTCString());
      wbsItem.rootWorkBreakDownTypeId = 'rwi1';
      expect(wbsItem.rootWorkBreakDownTypeId).toBe('rwi1');
      wbsItem.wbsItemDto.parentWorkBreakDownId = 'p1';
      expect(wbsItem.parentWbsItemId).toBe('p1');
      wbsItem.wbsItemDto.workBreakDownTypeId = 't1';
      expect(wbsItem.wbsTypeId).toBe('t1');
      wbsItem.parentWbsItem = new WbsItem();
      wbsItem.parentWbsItem.name = 'hello';
      expect(wbsItem.parentWbsItem.name).toBe('hello');
    });
  });

  describe('buildHierarchy', () => {
    it('should buildHierarchy', () => {
      let wbsType = new WbsType();
      wbsType.id = 'wt1';

      let wbsItem = new WbsItem();
      wbsItem.id = 'wi1';

      let wbsItem2 = new WbsItem();
      wbsItem2.id = 'wi2';
      wbsItem2.wbsItemDto.parentWorkBreakDownId = 'wi1';

      wbsItem.wbsItemDto.workBreakDownTypeId = 'wt1';
      wbsItem2.wbsItemDto.workBreakDownTypeId = 'wt1';
      wbsItem2.wbsItemDto.parentWorkBreakDownId = '1';

      let wbsTypes = [wbsType];
      let wbsItems = [wbsItem, wbsItem2];
      WbsItem.buildHierarchy(wbsTypes, wbsItems);
      expect(wbsItem.wbsType).toBe(wbsType);
    });
  });
});

describe('WbsType', () => {
  let subject: WbsType;

  beforeEach(() => {
    subject = new WbsType();
  });

  describe('constructor', () => {
    it('should create', () => {
      let wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = '1';
      wbsTypeDto.name = 'name1';

      let wbsType = new WbsType();
      expect(wbsType.id).toBeUndefined();

      wbsType = new WbsType(wbsTypeDto);
      expect(wbsType.id).toBe('1');
    });
  });

  describe('general', () => {
    it('should isHierarchyWbsType', () => {
      let wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = '1';
      wbsTypeDto.parentWorkBreakDownTypeId = '1';
      wbsTypeDto.rootWorkBreakDownTypeId = wbsTypeDto.id;

      let result = WbsTypeDto.isHierarchyWbsType(wbsTypeDto);
      expect(result).toBe(true);

      wbsTypeDto.parentWorkBreakDownTypeId = undefined;
      wbsTypeDto.rootWorkBreakDownTypeId = wbsTypeDto.id;
      result = WbsTypeDto.isHierarchyWbsType(wbsTypeDto);
      expect(result).toBe(true);
    });

    it('should get/set', () => {
      let wbsTypeDto = new WbsTypeDto();

      let wbsType = new WbsType(wbsTypeDto);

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
      let date = new Date();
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
  let subject: WbsHierarchy;

  beforeEach(() => {
    subject = new WbsHierarchy();
  });

  describe('constructor', () => {
    it('should create', () => {
      let wbsHierarchyDto = new WbsTypeDto();
      wbsHierarchyDto.id = '1';
      wbsHierarchyDto.name = 'name1';

      let wbsHierarchy = new WbsHierarchy();
      expect(wbsHierarchy.id).toBeUndefined();

      wbsHierarchy = new WbsHierarchy(wbsHierarchyDto);
      expect(wbsHierarchy.id).toBe('1');
    });
  });

  describe('general', () => {
    it('should get/set', () => {
      let wbsHierarchyDto = new WbsTypeDto();

      let wbsHierarchy = new WbsHierarchy(wbsHierarchyDto);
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
      let date = new Date();
      wbsHierarchy.lastModified = date;
      expect(wbsHierarchy.lastModified.toUTCString()).toBe(date.toUTCString());
      wbsHierarchy.created = date;
      expect(wbsHierarchy.created.toUTCString()).toBe(date.toUTCString());
      wbsHierarchy.rootWorkBreakDownTypeId = 'rwi1';
      expect(wbsHierarchy.rootWorkBreakDownTypeId).toBe('rwi1');
      wbsHierarchy.parentWbsTypeId = 'p1';
      expect(wbsHierarchy.parentWbsTypeId).toBe('p1');
      wbsHierarchy.isJobCostCategory = true;
      expect(wbsHierarchy.isJobCostCategory).toBe(true);
      wbsHierarchy.isOnline = true;
      expect(wbsHierarchy.isOnline).toBe(true);
      wbsHierarchy.isDefault = true;
      expect(wbsHierarchy.isDefault).toBe(true);
      wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;
      expect(wbsHierarchy.wbsTypeClient).toBe(WbsTypeClients.estimate);
      wbsHierarchy.clientId = 'c1';
      expect(wbsHierarchy.clientId).toBe('c1');
    });
  });

  describe('fromDto', () => {
    it('should fromDto', () => {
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
      expect(wbsHierarchy.wbsTypes[0].id).toBe(wbsHierarchyDto.wbsTypes[0].id);
      expect(wbsHierarchy.wbsTypes[0].name).toBe(wbsHierarchyDto.wbsTypes[0].name);
      expect(wbsHierarchy.wbsTypes[0].code).toBe(wbsHierarchyDto.wbsTypes[0].code);
    });
  });

  describe('toDto', () => {
    it('should toDto', () => {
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
      expect(wbsHierarchyDto.wbsTypes[0].id).toBe(wbsHierarchy.wbsTypes[0].id);
      expect(wbsHierarchyDto.wbsTypes[0].name).toBe(wbsHierarchy.wbsTypes[0].name);
      expect(wbsHierarchyDto.wbsTypes[0].code).toBe(wbsHierarchy.wbsTypes[0].code);
    });
  });

  describe('matchesAnyId', () => {
    it('should matchesAnyId', () => {
      let wbsHierarchyDto = new WbsTypeDto();
      wbsHierarchyDto.id = 'wh1';

      let wbsHierarchy = new WbsHierarchy(wbsHierarchyDto);
      wbsHierarchy.wbsTypes = [new WbsType()];
      wbsHierarchy.wbsTypes[0].id = 'wt1';

      expect(wbsHierarchy.matchesAnyId('wh1')).toBe(true);
      expect(wbsHierarchy.matchesAnyId('wt1')).toBe(true);
      expect(wbsHierarchy.matchesAnyId('xyz')).toBe(false);
    });
  });

  describe('getHierarchiesFromWbsTypeDtos', () => {
    it('should getHierarchiesFromWbsTypeDtos', () => {
      let wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = 'wt_hier';
      wbsTypeDto.code = 'code1_hier';
      wbsTypeDto.rootWorkBreakDownTypeId = 'wt_hier';

      let wbsTypeDto1 = new WbsTypeDto();
      wbsTypeDto1.id = 'wt1';
      wbsTypeDto1.code = 'code1';
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';
      wbsTypeDto1.rootWorkBreakDownTypeId = 'wt_hier';

      let wbsTypeDto2 = new WbsTypeDto();
      wbsTypeDto2.id = 'wt2';
      wbsTypeDto2.code = 'code2';
      wbsTypeDto2.rootWorkBreakDownTypeId = 'wt_hier';
      wbsTypeDto2.parentWorkBreakDownTypeId = 'wt1';

      let result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2]);
      expect(result[0].wbsTypes.length).toBe(2);

      // this gets changed by getHierarchiesFromWbsTypeDtos, restore
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';

      result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2], ['wt_hier']);
      expect(result[0].wbsTypes.length).toBe(2);

      // this gets changed by getHierarchiesFromWbsTypeDtos, restore
      wbsTypeDto1.parentWorkBreakDownTypeId = 'wt_hier';

      result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2], ['wt_hier_no']);
      expect(result.length).toBe(0);

      wbsTypeDto.wbsTypeClient = WbsTypeClients.estimate;
      wbsTypeDto.clientId = 'client1';
      wbsTypeDto.isOnline = false;
      result = WbsHierarchy.getHierarchiesFromWbsTypeDtos([wbsTypeDto, wbsTypeDto1, wbsTypeDto2]);
      expect(result[0].isOnline).toBe(true);
    });
  });

  describe('createSimpleHierarchy', () => {
    it('should createSimpleHierarchy', () => {
      let result = WbsHierarchy.createSimpleHierarchy('hello');
      expect(result.wbsTypes.length).toBe(1);
      expect(result.name).toBe('hello');
      expect(result.wbsTypes[0].name).toBe('hello Level 1');

      result = WbsHierarchy.createSimpleHierarchy('hello', 2, 'clientid');
      expect(result.wbsTypeClient).toBe(WbsTypeClients.estimate);
    });
  });

  describe('ensureWbsTypeOrder', () => {
    it('should ensureWbsTypeOrder', () => {
      let result = WbsHierarchy.createSimpleHierarchy('simple', 3);
      let wbsTypes: WbsTypeDto[] = [];

      // set up like it would come in from service
      result.wbsTypes[0].wbsTypeDto.parentWorkBreakDownTypeId = result.wbsHierarchyTypeDto.id;

      // make a scrambled order
      wbsTypes.push(result.wbsTypes[0].wbsTypeDto);
      wbsTypes.push(result.wbsTypes[2].wbsTypeDto);
      wbsTypes.push(result.wbsHierarchyTypeDto);
      wbsTypes.push(result.wbsTypes[1].wbsTypeDto);

      let reordered = WbsHierarchy.ensureWbsTypeOrder(wbsTypes);
      expect(WbsTypeDto.isHierarchyWbsType(reordered[0])).toBe(true);
      expect(reordered[1].parentWorkBreakDownTypeId).toBe(reordered[0].id);
      expect(reordered[2].parentWorkBreakDownTypeId).toBe(reordered[1].id);
      expect(reordered[3].parentWorkBreakDownTypeId).toBe(reordered[2].id);
    });
  });
});

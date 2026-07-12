import {
  AssemblyMemberItem,
  AssemblyMemberType,
  BrowserListItem
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostDto,
  ItemDto
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { BrowserListWbsItem, WbsItem, WbsItemDto} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  AddEstimateTakeoffItem,
} from './estimate-model';
import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { EstimateItem, EstimateDataSource, Estimate } from '@hcworkspace/ecui/shared/estimates/feature';

describe('AddEstimateTakeoffItem', () => {

  describe('toEstimateItem', () => {
    let assemblyMember: AssemblyMember;
    let assemblyDto: AssemblyDto;
    let itemDto: ItemDto;
    let estimate: Estimate;

    beforeEach(() => {
      assemblyMember = new AssemblyMember();
      assemblyMember.id = '1';
      assemblyMember.description = 'test';
      assemblyMember.items = [];

      assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [assemblyMember];

      const costDto = new CostDto();
      costDto.code = '007';
      costDto.costTypeId = '1';
      costDto.costCenterId = '1';
      costDto.jobCostCategoryId = '1';
      costDto.unitCost = 1;

      itemDto = new ItemDto();
      itemDto.code = 'abc';
      itemDto.description = 'item';
      itemDto.id = 'a';
      itemDto.costs = {};
      itemDto.costs['costTypeCode'] = costDto;
      itemDto.takeoffUnit = 'sqft';
      itemDto.workBreakDownIds = {};

      estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
    });

    it('should create EstimateItem with correct properties when converting from assembly BrowserListItem', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, ""));
      addEstimateTakeoffItem.assemblyMembersResolved = [itemDto];

      expect(addEstimateTakeoffItem.isAssembly).toBe(true);
      expect(addEstimateTakeoffItem.getAssemblyMembers().length).toBe(1);
      expect(addEstimateTakeoffItem.getAssemblySpecVariables().length).toBe(0);

      expect(addEstimateTakeoffItem.keyFieldDisplayValue).toBeDefined();

      const estItem = addEstimateTakeoffItem.toEstimateItem(estimate);

      expect(estItem instanceof EstimateItem).toBe(true);
      expect(estItem.takeoffId).toBeDefined();
      expect(estItem.estimateId).toEqual(estimate.id);
      expect(estItem.assemblyHeaderId).toEqual(assemblyDto.id);
      expect(estItem.description).toEqual(assemblyDto.description);
    });

    it('should set child item description from assemblyMember description when converting assembly (MEPTW-2914)', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, ""));
      addEstimateTakeoffItem.assemblyMembersResolved = [itemDto];

      const estItem = addEstimateTakeoffItem.toEstimateItem(estimate);

      expect(estItem.childItems[0].description).toEqual(assemblyMember.description);
      expect(estItem.childItems[0].estimateId).toEqual(estimate.id);
      expect(estItem.childItems[0].costLibraryItemId).toEqual(itemDto.id);
    });

    it('should set all fields to empty values when loading from undefined assembly BrowserListItem', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(undefined, ""));

      expect(addEstimateTakeoffItem.id).toEqual('');
      expect(addEstimateTakeoffItem.code).toEqual('');
      expect(addEstimateTakeoffItem.unit).toEqual('');
      expect(addEstimateTakeoffItem.partNumber).toEqual('');
      expect(addEstimateTakeoffItem.description).toEqual('');
      expect(addEstimateTakeoffItem.workBreakDownIds).toEqual({});
    });

    it('should create EstimateItem with empty code when converting from empty item BrowserListItem', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromItemDto(new ItemDto(), ""));

      const estItem = addEstimateTakeoffItem.toEstimateItem(estimate);

      expect(addEstimateTakeoffItem.isAssembly).toBe(false);
      expect(addEstimateTakeoffItem.getAssemblyMembers().length).toBe(0);
      expect(addEstimateTakeoffItem.getAssemblySpecVariables().length).toBe(0);

      expect(estItem instanceof EstimateItem).toBe(true);
      expect(estItem.estimateId).toEqual(estimate.id);
      expect(addEstimateTakeoffItem.code).toEqual('');
    });

    it('should return empty string for keyFieldDisplayValue and partNumber when code is undefined', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromItemDto(new ItemDto(), ""));
      addEstimateTakeoffItem.code = undefined;

      expect(addEstimateTakeoffItem.keyFieldDisplayValue).toEqual('');
      expect(addEstimateTakeoffItem.partNumber).toEqual('');
    });

    it('should return code as keyFieldDisplayValue when id and description are set alongside code', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.id = '1';
      addEstimateTakeoffItem.description = 'desc';
      addEstimateTakeoffItem.code = 'code';

      expect(addEstimateTakeoffItem.keyFieldDisplayValue).toEqual('code');
    });
  });

  describe('BrowserListWbsItem', () => {
    it('should return empty string for title when created without WbsItem', () => {
      const browserListWbsItem = new BrowserListWbsItem();
      browserListWbsItem.isExpanded = true;
      browserListWbsItem.isSelected = false;

      expect(browserListWbsItem.title).toEqual('');
    });

    it('should return formatted title when created with WbsItem containing code and name', () => {
      const wbsDto = new WbsItemDto();
      wbsDto.id = '1';
      wbsDto.code = 'code';
      wbsDto.name = 'name';

      const browserListWbsItem = new BrowserListWbsItem(new WbsItem(wbsDto));

      expect(browserListWbsItem.title).toEqual('code - name');
    });

    it('should return updated title when code is changed after initialization', () => {
      const wbsDto = new WbsItemDto();
      wbsDto.id = '1';
      wbsDto.code = 'code';
      wbsDto.name = 'name';

      const browserListWbsItem = new BrowserListWbsItem(new WbsItem(wbsDto));
      browserListWbsItem.code = '101';

      expect(browserListWbsItem.title).toEqual('101 - name');
    });

    it('should return 0 when comparing two WbsDtos with the same code and name', () => {
      const wbsDto = new WbsItemDto();
      wbsDto.id = '1';
      wbsDto.code = '101';
      wbsDto.name = 'name';

      const wbsDto2 = new WbsItemDto();
      wbsDto2.code = '101';
      wbsDto2.name = 'name';

      expect(BrowserListWbsItem.compare(wbsDto, wbsDto2)).toBe(0);
    });

    it('should not allow setting workBreakDownIds and costItemsByCode on WbsItem BrowserListItem', () => {
      const wbsDto = new WbsItemDto();
      const bli = BrowserListItem.createFromWbsItemDto(wbsDto);

      bli.workBreakDownIds = { CSI: "1" };
      expect(Object.keys(bli.workBreakDownIds).length).toBe(0);

      bli.costItemsByCode = { Labor: new CostDto() };
      expect(Object.keys(bli.costItemsByCode).length).toBe(0);
    });
  });

  describe('general', () => {
    it('should return false for isAssembly and populate item properties when loadFromBrowserListItem is called with item', () => {
      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      expect(addEstimateTakeoffItem.isAssembly).toBeFalsy();

      const costDto = new CostDto();
      costDto.code = '007';
      costDto.costTypeId = '1';
      costDto.costCenterId = '1';
      costDto.jobCostCategoryId = '1';

      const itemDto = new ItemDto();
      itemDto.code = 'abc';
      itemDto.description = 'item';
      itemDto.id = 'a';
      itemDto.costs = {};
      itemDto.costs['costTypeCode'] = costDto;
      itemDto.takeoffUnit = 'sqft';
      itemDto.workBreakDownIds = {};

      const bli = BrowserListItem.createFromItemDto(itemDto, 'center');
      addEstimateTakeoffItem.loadFromBrowserListItem(bli);

      expect(addEstimateTakeoffItem.keyFieldDisplayValue).toBe(itemDto.code);
      expect(addEstimateTakeoffItem.id).toBeDefined();
      expect(addEstimateTakeoffItem.code).toBeDefined();
      expect(addEstimateTakeoffItem.costItemsByCode).toBeDefined();
      expect(addEstimateTakeoffItem.description).toBeDefined();
      expect(addEstimateTakeoffItem.unit).toBeDefined();
      expect(addEstimateTakeoffItem.workBreakDownIds).toBeDefined();
    });

    it('should produce a deep copy with matching properties when duplicate is called', () => {
      const costDto = new CostDto();
      costDto.code = '007';
      costDto.costTypeId = '1';
      costDto.costCenterId = '1';
      costDto.jobCostCategoryId = '1';

      const itemDto = new ItemDto();
      itemDto.code = 'abc';
      itemDto.description = 'item';
      itemDto.id = 'a';
      itemDto.costs = {};
      itemDto.costs['costTypeCode'] = costDto;
      itemDto.takeoffUnit = 'sqft';
      itemDto.workBreakDownIds = {};

      const assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [];

      const member = new AssemblyMember();
      member.description = 'test 1';
      const ami = new AssemblyMemberItem();
      ami.itemId = itemDto.id;
      member.items = [ami];
      assemblyDto.members.push(member);

      const variable = new Variable();
      assemblyDto.variables = [variable];

      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, 'center'));
      addEstimateTakeoffItem.assemblyMembersResolved.push(new ItemDto());

      const dup = AddEstimateTakeoffItem.duplicate(addEstimateTakeoffItem);

      expect(dup).toBeDefined();
      expect(dup).not.toBe(addEstimateTakeoffItem);
      expect(dup.isAssembly).toBe(true);
      expect(dup.code).toEqual(addEstimateTakeoffItem.code);
      expect(dup.description).toEqual(addEstimateTakeoffItem.description);
      expect(dup.assemblyMembersResolved.length).toEqual(addEstimateTakeoffItem.assemblyMembersResolved.length);
    });

    it('should resolve assembly member items when createFromBrowserListItem is called with item lookup', () => {
      const itemDto = new ItemDto();
      itemDto.code = 'abc';
      itemDto.description = 'item';
      itemDto.id = 'a';
      itemDto.costs = {};
      itemDto.takeoffUnit = 'sqft';
      itemDto.workBreakDownIds = {};

      const assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [];

      const member = new AssemblyMember();
      member.description = 'test 1';
      const ami = new AssemblyMemberItem();
      ami.itemId = itemDto.id;
      member.items = [ami];
      assemblyDto.members.push(member);

      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, 'center'));

      const dup = AddEstimateTakeoffItem.createFromBrowserListItem(addEstimateTakeoffItem, '', (id: string) => itemDto);

      expect(dup).toBeDefined();
      expect(dup.assemblyMembersResolved.length).toBe(1);
      expect(dup.assemblyMembersResolved[0]).toBe(itemDto);
    });

    it('should produce single undefined entry to assemblyMembersResolved when createFromBrowserListItem is called with empty member items', () => {
      const itemDto = new ItemDto();
      itemDto.id = 'a';

      const assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [];

      const member = new AssemblyMember();
      member.description = 'test 1';
      member.items = [];
      assemblyDto.members.push(member);

      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, 'center'));

      const dup = AddEstimateTakeoffItem.createFromBrowserListItem(addEstimateTakeoffItem, '', (id: string) => itemDto);

      expect(dup).toBeDefined();
      expect(dup.assemblyMembersResolved.length).toBe(1);
      expect(dup.assemblyMembersResolved[0]).toBeUndefined();
    });

    it('should create BrowserListItem with empty values when created from empty WbsItemDto', () => {
      const wbsDto = new WbsItemDto();
      const bli = BrowserListItem.createFromWbsItemDto(wbsDto);

      expect(bli.unit).toBeFalsy();
      expect(bli.code).toBe("");
      expect(bli.partNumber).toBeFalsy();
    });

    it('should getAssemblyMembers', () => {
      const itemDto = new ItemDto();
      itemDto.id = 'a';

      const assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [];

      const member = new AssemblyMember();
      member.description = 'test 1';
      member.items = [];
      assemblyDto.members.push(member);
      const member2 = new AssemblyMember();
      member2.description = 'test 2';
      member2.items = [];
      assemblyDto.members.push(member2);

      const addEstimateTakeoffItem = new AddEstimateTakeoffItem();
      addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, 'center'));

      const members = addEstimateTakeoffItem.getAssemblyMembers();

      expect(members.length).toBe(2);
      expect(members[0]).toBe(member);
      expect(members[1]).toBe(member2);
      expect(addEstimateTakeoffItem.assemblyHasLookupMembers).toBe(false);
    });

    it('should getAssemblySpecificationVariables', () => {
      const itemDto = new ItemDto();
      itemDto.id = 'a';

      const assemblyDto = new AssemblyDto();
      assemblyDto.code = 'cab';
      assemblyDto.description = 'assembly';
      assemblyDto.id = 'b';
      assemblyDto.unit = 'm2';
      assemblyDto.workBreakDownIds = {};
      assemblyDto.members = [];
      const choice11 = new VariableChoice();
      const choice12 = new VariableChoice();
      choice11.code = 11;
      choice12.code = 12;
      const variable1 = new Variable('id1', 'Length');
      variable1.choices = [choice11, choice12];

      const choice21 = new VariableChoice();
      const choice22 = new VariableChoice();
      choice21.code = 21;
      choice22.code = 22;
      const variable2 = new Variable('id2', 'Width');
      variable2.choices = [choice21, choice22];

      const variable3 = new Variable('id3', 'Count');

      assemblyDto.variables = [variable1, variable2, variable3];

      const member = new AssemblyMember();
      member.id = '1';
      member.description = 'test 1';
      member.memberType = AssemblyMemberType.Lookup;
      member.items = [];
      member.lookupVariables = [variable1.name];

      const member2 = new AssemblyMember();
      member2.id = '2';
      member2.description = 'test 2';
      member2.memberType = AssemblyMemberType.Lookup;      
      member2.items = [];
      member2.lookupVariables = [variable1.name, variable2.name];

      assemblyDto.members = [member, member2];

      const costLibraryId = '';
      const costLibraryItemLookup = (id: string, itemGotDeleted?: boolean): ItemDto => {
        const item1 = new ItemDto();
        item1.id = '1';
        const item2 = new ItemDto();
        item2.id = '2';
        const items = [item1, item2];

        return items.find((item) => item.id == id);
      }

      const bli = BrowserListItem.createFromAssemblyDto(assemblyDto, 'center');
      const addEstimateTakeoffItem = AddEstimateTakeoffItem.createFromBrowserListItem(bli, costLibraryId, costLibraryItemLookup);

      //addEstimateTakeoffItem.loadFromBrowserListItem(BrowserListItem.createFromAssemblyDto(assemblyDto, 'center'));

      const specVars = addEstimateTakeoffItem.getAssemblySpecVariables();
      const members = addEstimateTakeoffItem.getAssemblyMembers();

      expect(members.length).toBe(2);
      expect(members[0].id).toBe(member.id);
      expect(members[1].id).toBe(member2.id);

      expect(specVars.length).toBe(2);
      expect(specVars[0].name).toBe(variable1.name);
      expect(specVars[1].name).toBe(variable2.name);

      expect(addEstimateTakeoffItem.assemblyHasLookupMembers).toBe(true);

    });    
  });
});

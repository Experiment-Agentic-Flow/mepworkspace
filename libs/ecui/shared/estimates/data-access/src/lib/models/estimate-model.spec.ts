import {
  AssemblyMemberItem
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  CostDto,
  ItemDto
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsItem, WbsItemDto} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  //AddEstimateItemUserAppData,
  AddEstimateTakeoffItem,
  BrowserListItem,
  BrowserListWbsItem,
} from './estimate-model';
import { FormulaDto, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { EstimateItem, EstimateDataSource, Estimate } from '@hcworkspace/ecui/shared/estimates/feature';

describe('EstimateModel', () => {
  it('BrowserListWbsItem ', () => {
    let browserListWbsItem = new BrowserListWbsItem();
    browserListWbsItem.isExpanded = true;
    browserListWbsItem.isSelected = false;

    let title = browserListWbsItem.title;
    expect(title).toEqual('');

    const wbsDto = new WbsItemDto();
    wbsDto.id = '1';
    wbsDto.code = 'code';
    wbsDto.name = 'name';

    browserListWbsItem = new BrowserListWbsItem(new WbsItem(wbsDto));
    browserListWbsItem.isExpanded = true;
    browserListWbsItem.isSelected = false;

    title = browserListWbsItem.title;
    expect(title).toEqual('code - name');

    browserListWbsItem.code = '101';
    title = browserListWbsItem.title;
    expect(title).toEqual('101 - name');

    //    addEstimateWbsItem.name = 'name';
    //    title = addEstimateWbsItem.title;
    //    expect(title).toEqual('101 - name');

    const wbsDto2 = new WbsItemDto();
    wbsDto2.code = '101';
    wbsDto2.name = 'name';
    expect(BrowserListWbsItem.compare(wbsDto, wbsDto2)).toBe(0);
  });

  function testGetProps(item: AddEstimateTakeoffItem, isItem: boolean) {
    expect(item.id).toBeDefined();
    expect(item.code).toBeDefined();
    if (isItem) expect(item.costs).toBeDefined();
    expect(item.description).toBeDefined();
    expect(item.unit).toBeDefined();
    expect(item.workBreakDownIds).toBeDefined();
  }

  function setProps(item: AddEstimateTakeoffItem) {
    item.id = item.id.toUpperCase();
    item.code = item.code.toUpperCase();
    item.description = item.description.toUpperCase();
    item.workBreakDownIds = item.workBreakDownIds;
    item.costs = item.costs;
  }

  // TODO: Revise
  it('AddEstimateTakeoffItem', () => {
    let addEstimateTakeoffItem = new AddEstimateTakeoffItem();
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

    let bli = BrowserListItem.createFromItemDto(itemDto, 'center');
    addEstimateTakeoffItem = bli.toAddEstimateTakeoffItem();

    expect(addEstimateTakeoffItem).toBeDefined();
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toBe(itemDto.code);
    expect(addEstimateTakeoffItem.descValue).toBe(itemDto.description);


    testGetProps(addEstimateTakeoffItem, true);


    setProps(addEstimateTakeoffItem);

    // estimate = addEstimateTakeoffItem.toEstimateItem('est1');
    // expect(estimate).toBeDefined();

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
    member.description = 'test 1';

    assemblyDto.variables = [];
    assemblyDto.variables.push(variable);

    bli = BrowserListItem.createFromAssemblyDto(assemblyDto, 'center');
    addEstimateTakeoffItem = bli.toAddEstimateTakeoffItem();
    testGetProps(addEstimateTakeoffItem, false);
    setProps(addEstimateTakeoffItem);
    addEstimateTakeoffItem.assemblyMembersResolved.push(new ItemDto());

    // estimate = addEstimateTakeoffItem.toEstimateItem('est1');
    // expect(estimate).toBeDefined();

    let dup = AddEstimateTakeoffItem.duplicate(addEstimateTakeoffItem);
    expect(dup).toBeDefined();

    dup = AddEstimateTakeoffItem.createFromBrowserListItem(addEstimateTakeoffItem, '', (id: string) => itemDto);
    expect(dup).toBeDefined();
    member.items.clear();

    dup = AddEstimateTakeoffItem.createFromBrowserListItem(addEstimateTakeoffItem, '', (id: string) => itemDto);
  });

  // it('AddEstimateItemUserAppData', () => {
  //   const userData = new AddEstimateItemUserAppData();
  //   userData.selectedCostCenterId = 'costCenter1';
  //   userData.selectedCostLibraryId = 'costLibrary1';

  //   const addEstimateItemUserAppData = new AddEstimateItemUserAppData(userData);
  //   const selectedCostLibraryIdWithCostCenter = addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter;

  //   expect(selectedCostLibraryIdWithCostCenter).toEqual('costLibrary1@costCenter1');
  // });

  it('toEstimateItem', () => {
    const assemblyMember = new AssemblyMember();
    assemblyMember.id = '1';
    assemblyMember.description = 'test';
    assemblyMember.items = [];

    const assemblyDto = new AssemblyDto();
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
    
    const itemDto = new ItemDto();
    itemDto.code = 'abc';
    itemDto.description = 'item';
    itemDto.id = 'a';
    itemDto.costs = {};
    itemDto.costs['costTypeCode'] = costDto;
    itemDto.takeoffUnit = 'sqft';
    itemDto.workBreakDownIds = {};

    let addEstimateTakeoffItem = BrowserListItem.createFromAssemblyDto(assemblyDto, "").toAddEstimateTakeoffItem();
    addEstimateTakeoffItem.assemblyMembersResolved = [itemDto];
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toBeDefined();
    expect(addEstimateTakeoffItem.descValue).toBeDefined();

    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    const estItem = addEstimateTakeoffItem.toEstimateItem(estimate);
    expect(estItem instanceof EstimateItem).toBeTruthy();
    expect(estItem.takeoffId).toBeDefined();
    
    //MEPTW-2914 bug- the assembly member item in estimate should contain updated description
    expect(estItem.childItems[0].description).toEqual(assemblyMember.description);

    addEstimateTakeoffItem = BrowserListItem.createFromAssemblyDto(undefined, "").toAddEstimateTakeoffItem();    
    expect(addEstimateTakeoffItem.id).toEqual('');
    expect(addEstimateTakeoffItem.code).toEqual('');
    expect(addEstimateTakeoffItem.unit).toEqual('');
    expect(addEstimateTakeoffItem.partNumber).toEqual('');
    
    expect(addEstimateTakeoffItem.description).toEqual('');
    expect(addEstimateTakeoffItem.workBreakDownIds).toEqual({});

    // else path
    const addEstimateTakeoffItem2 = BrowserListItem.createFromItemDto(new ItemDto(), "").toAddEstimateTakeoffItem();    
    addEstimateTakeoffItem2.toEstimateItem(estimate);
    expect(addEstimateTakeoffItem2.code).toEqual('');
    addEstimateTakeoffItem2.code = undefined;
    expect(addEstimateTakeoffItem2.keyFieldDisplayValue).toEqual('');
    expect(addEstimateTakeoffItem2.descValue).toEqual('');
    expect(addEstimateTakeoffItem2.partNumber).toEqual('');


    addEstimateTakeoffItem = new AddEstimateTakeoffItem();
    addEstimateTakeoffItem.id = '1';
    addEstimateTakeoffItem.description = 'desc';
    addEstimateTakeoffItem.code = 'code';
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toEqual('code');
    expect(addEstimateTakeoffItem.descValue).toEqual('desc');
  });

  it('createFromWbsItemDto', () => {
    const wbsDto = new WbsItemDto();
    const bli = BrowserListItem.createFromWbsItemDto(wbsDto);
    
    wbsDto.id = '1';
    wbsDto.code = 'test';
    wbsDto.name = 'test';

    expect(bli.unit).toBeFalsy();
    expect(bli.code).toBe(" ");
    expect(bli.unit).toBeFalsy();
    expect(bli.partNumber).toBeFalsy();    
    bli.workBreakDownIds = { CSI: "1"};
    expect((Object.keys(bli.workBreakDownIds)).length).toBe(0);

    bli.costs = { Labor: new CostDto()};
    expect((Object.keys(bli.costs)).length).toBe(0);
  });

  it('BrowserListWbsItem getters setters', () => {
    const wbsDto = new WbsItemDto();
    const bli = new BrowserListWbsItem(new WbsItem(wbsDto));

    bli.id = "1";
    expect(wbsDto.id).toBe(bli.id);

    bli.name = "test";
    expect(wbsDto.name).toBe(bli.name);

    bli.code = "test";
    expect(wbsDto.code).toBe(bli.code);

    bli.parentWorkBreakDownId = "1";
    expect(wbsDto.parentWorkBreakDownId).toBe(bli.parentWorkBreakDownId);
    
    bli.workBreakDownTypeId = "1";
    expect(wbsDto.workBreakDownTypeId).toBe(bli.workBreakDownTypeId);    
  });  

});

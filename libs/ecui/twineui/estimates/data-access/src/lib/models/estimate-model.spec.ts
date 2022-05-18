import {
  AssemblyMemberItem
} from '@hcworkspace/ecui/cost-library/data-access';
import {
  CostDto,
  ItemDto
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import {
  AddEstimateItemUserAppData,
  AddEstimateTakeoffItem,
  AddEstimateWbsItem,
  EstimateWbsItem
} from './estimate-model';
import { FormulaDto, Variable } from '@hcworkspace/ecui/twine-persist';
import { EstimateItem, EstimateDataSource, Estimate } from '@hcworkspace/ecui/estimates/feature';

describe('EsimateModel', () => {
  it('AddEstimateWbsItem ', () => {
    let addEstimateWbsItem = new AddEstimateWbsItem();
    addEstimateWbsItem.isExpanded = true;
    addEstimateWbsItem.isSelected = false;

    let title = addEstimateWbsItem.title;
    expect(title).toEqual('');

    const estimateWbsItem = new EstimateWbsItem(new EstimateWbsItem());
    estimateWbsItem.id = '1';
    estimateWbsItem.code = 'code';
    estimateWbsItem.name = 'name';

    addEstimateWbsItem = new AddEstimateWbsItem(estimateWbsItem);
    addEstimateWbsItem.isExpanded = true;
    addEstimateWbsItem.isSelected = false;

    addEstimateWbsItem.name = 'name';
    title = addEstimateWbsItem.title;
    expect(title).toEqual('code - name');

    addEstimateWbsItem.code = '101';
    title = addEstimateWbsItem.title;
    expect(title).toEqual('101 - name');

    //    addEstimateWbsItem.name = 'name';
    //    title = addEstimateWbsItem.title;
    //    expect(title).toEqual('101 - name');

    const wbsDto = new WbsDto();
    wbsDto.code = 'code';
    wbsDto.name = 'name';
    expect(EstimateWbsItem.compare(wbsDto, wbsDto)).toBe(0);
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

    addEstimateTakeoffItem = AddEstimateTakeoffItem.createFromItemDto(itemDto, 'center');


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

    addEstimateTakeoffItem = AddEstimateTakeoffItem.createFromAssemblyDto(assemblyDto, 'center');
    testGetProps(addEstimateTakeoffItem, false);
    setProps(addEstimateTakeoffItem);
    addEstimateTakeoffItem.assemblyMembersResolved.push(new ItemDto());

    // estimate = addEstimateTakeoffItem.toEstimateItem('est1');
    // expect(estimate).toBeDefined();

    let dup = AddEstimateTakeoffItem.duplicate(addEstimateTakeoffItem);
    expect(dup).toBeDefined();

    dup = AddEstimateTakeoffItem.duplicateForAddList(addEstimateTakeoffItem, '', (id: string) => itemDto);
    expect(dup).toBeDefined();
    member.items.clear();

    dup = AddEstimateTakeoffItem.duplicateForAddList(addEstimateTakeoffItem, '', (id: string) => itemDto);
  });

  it('AddEstimateItemUserAppData', () => {
    const userData = new AddEstimateItemUserAppData();
    userData.selectedCostCenterId = 'costCenter1';
    userData.selectedCostLibraryId = 'costLibrary1';

    const addEstimateItemUserAppData = new AddEstimateItemUserAppData(userData);
    const selectedCostLibraryIdWithCostCenter = addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter;

    expect(selectedCostLibraryIdWithCostCenter).toEqual('costLibrary1@costCenter1');
  });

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

    let addEstimateTakeoffItem = new AddEstimateTakeoffItem();
    addEstimateTakeoffItem.assemblyDto = assemblyDto;
    addEstimateTakeoffItem.assemblyMembersResolved = [itemDto];
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toBeDefined();
    expect(addEstimateTakeoffItem.descValue).toBeDefined();

    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    const estItem = addEstimateTakeoffItem.toEstimateItem(estimate);
    expect(estItem instanceof EstimateItem).toBeTruthy();
    //MEPTW-2914 bug- the assembly member item in estimate should contain updated description
    expect(estItem.childItems[0].description).toEqual(assemblyMember.description);

    addEstimateTakeoffItem.assemblyDto = undefined;
    expect(addEstimateTakeoffItem.id).toEqual('');
    expect(addEstimateTakeoffItem.code).toEqual('');
    expect(addEstimateTakeoffItem.unit).toEqual('');
    expect(addEstimateTakeoffItem.description).toEqual('');
    expect(addEstimateTakeoffItem.workBreakDownIds).toEqual({});

    // else path
    addEstimateTakeoffItem.itemDto = new ItemDto();
    addEstimateTakeoffItem.toEstimateItem(estimate);
    expect(addEstimateTakeoffItem.code).toEqual('');
    addEstimateTakeoffItem.code = undefined;
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toEqual('');
    expect(addEstimateTakeoffItem.descValue).toEqual('');

    assemblyDto.code = undefined;
    addEstimateTakeoffItem.assemblyDto = assemblyDto;
    expect(addEstimateTakeoffItem.code).toEqual('');
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toEqual('');
    expect(addEstimateTakeoffItem.descValue).toEqual('assembly');
    addEstimateTakeoffItem.code = undefined;

    addEstimateTakeoffItem = new AddEstimateTakeoffItem();
    addEstimateTakeoffItem.id = '1';
    addEstimateTakeoffItem.description = 'desc';
    addEstimateTakeoffItem.code = 'code';
    expect(addEstimateTakeoffItem.keyFieldDisplayValue).toEqual('');
    expect(addEstimateTakeoffItem.descValue).toEqual('');
  });
});

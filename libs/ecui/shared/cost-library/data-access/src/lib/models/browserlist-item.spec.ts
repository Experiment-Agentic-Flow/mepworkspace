import {
  CostDto,
  ItemDto
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {  AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { BrowserListItem } from './browserlist-item';

describe('BrowserListItem', () => {
  it('should createFromItemDto', () => {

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
    itemDto.workBreakDownIds = { test: "1"};

    let bli = BrowserListItem.createFromItemDto(itemDto, 'center');
    expect(bli.description).toBe(itemDto.description);
    expect(bli.unit).toBe(itemDto.takeoffUnit);
    expect(bli.code).toBe(itemDto.code);
    expect(bli.partNumber).toBe(itemDto.partNumber);    
    expect(bli.workBreakDownIds["test"]).toBe("1");

    expect(bli.isItem).toBe(true);
    expect(bli.isAssembly).toBe(false);
    expect(bli.isWbsItemHeader).toBe(false);
  });

  it('should createFromAssemblyDto', () => {
    const assemblyDto = new AssemblyDto();
    assemblyDto.code = 'cab';
    assemblyDto.description = 'assembly';
    assemblyDto.id = 'b';
    assemblyDto.unit = 'm2';
    assemblyDto.workBreakDownIds = { test: "1"};
    assemblyDto.partNumber = "#6";

    let bli = BrowserListItem.createFromAssemblyDto(assemblyDto, 'center');    
    expect(bli.description).toBe(assemblyDto.description);
    expect(bli.unit).toBe(assemblyDto.unit);
    expect(bli.code).toBe(assemblyDto.code);
    expect(bli.partNumber).toBe(assemblyDto.partNumber);    
    expect(bli.workBreakDownIds["test"]).toBe("1");

    expect(bli.isItem).toBe(false);
    expect(bli.isAssembly).toBe(true);
    expect(bli.isWbsItemHeader).toBe(false);
  });

  it('should createFromItemDto', () => {
    const wbsItemDto = {} as { code: string, name: string, id: string };
    wbsItemDto.code = 'code1';
    wbsItemDto.name = 'name1';
    wbsItemDto.id = 'b';

    let bli = BrowserListItem.createFromWbsItemDto(wbsItemDto);    
    expect(bli.description).toBe("code1 - name1");

    expect(bli.isItem).toBe(false);
    expect(bli.isAssembly).toBe(false);
    expect(bli.isWbsItemHeader).toBe(true);
  });
});

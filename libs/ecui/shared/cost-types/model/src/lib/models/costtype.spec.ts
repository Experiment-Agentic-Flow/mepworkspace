import { CostType } from './cost-type';
import { CostTypeDto } from './cost-type-dto';
import { CostCategory, CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';

describe('CostType Utils', () => {
  const allCostTypeDtos: CostTypeDto[] = [];
  const mockCostTypes = CostTypeTemplates.getMockCostTypes();
  const systemCostTypes = mockCostTypes;

  beforeEach(() => {
    let costType = new CostTypeDto();
    costType.id = '1';
    costType.code = '';
    costType.name = 'Labor';
    costType.order = 1;
    costType.iconName = 'user';
    costType.costCategory = 'labor';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Crew';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);
  });

  it('should displayNameFromFieldName', () => {
    expect(CostType.displayNameFromFieldName({ displayNameBook: 'hello' }, 'Book')).toBe('hello');
    expect(CostType.displayNameFromFieldName({ displayNameBook: 'hello' }, 'House')).toBe(undefined);
    expect(CostType.displayNameFromFieldName({ displayNameBook: 5 }, 'House')).toBe(undefined);
  });

  it('should iconNameToCostCategory', () => {
    expect(CostType.iconNameToCostCategory(CostType.iconNames.Labor)).toBe(CostCategory.Labor);
    expect(CostType.iconNameToCostCategory(CostType.iconNames.Equipment)).toBe(CostCategory.Equipment);
    expect(CostType.iconNameToCostCategory(CostType.iconNames.Material)).toBe(CostCategory.Material);
    expect(CostType.iconNameToCostCategory(CostType.iconNames.Subcontractor)).toBe(CostCategory.Subcontractor);
    expect(CostType.iconNameToCostCategory(CostType.iconNames.Other)).toBe(CostCategory.Other);
    expect(CostType.iconNameToCostCategory('Name')).toBe(CostCategory.None);
  });

  it('should getCostTypeCodesFromCosts', () => {
    let codes = CostType.getCostTypeCodesFromCosts({ labor: {}, material: {} });
    expect(codes.length).toBe(2);

    codes = CostType.getCostTypeCodesFromCosts({ 'labor@east': {}, 'labor@west': {} });
    expect(codes.length).toBe(1);
  });

  it('should cleanupCostTypes', () => {
    let costType1 = new CostType();
    let costType2 = new CostType();
    let costType3 = new CostType();
    let costType4 = new CostType();
    costType1.order = 2;
    costType1.name = 'Labor';
    costType1.code = 'labor';
    costType1.isDeleted = false;
    costType1.lastModified = new Date();
    costType2.order = 1;
    costType2.name = 'Labor';
    costType2.code = 'labor';
    costType2.isDeleted = true;
    costType2.lastModified = new Date();
    costType3.order = 3;
    costType3.name = 'Other';
    costType3.code = 'other';
    costType3.isDeleted = true;
    costType3.lastModified = new Date();
    costType4.order = 7;
    costType4.name = 'Subs';
    costType4.code = 'subs';
    costType4.isDeleted = false;
    costType4.lastModified = new Date();

    let costTypes = [costType1, costType2, costType3, costType4];
    CostType.cleanupCostTypes(costTypes);
    expect(costTypes.length).toBe(3);
    expect(costTypes[0].code).toBe('labor');
    expect(costTypes[1].code).toBe('subs');
    expect(costTypes[2].code).toBe('other');
  });

  it('should get hashours', () => {
    let costType = new CostType();
    costType.id = 'id';
    costType.name = 'name';
    costType.code = 'Code';
    costType.order = 4;
    costType.iconName = CostType.iconNames.Labor;
    costType.conversionFlags = 4;
    costType.hasHours;
    expect(costType.hasHours).toBeDefined();
  });
});

import { CostTypeTemplates } from './cost-type-templates';
import { CostType } from './cost-type';
import { CostTypeDto } from './cost-type-dto';
import { CostCategory } from './cost-category';
import { AdjustmentMethod, CostTypeFlags } from '@hcworkspace/ecui/shared/cost-types/model';

describe('CostTypeTemplates', () => {
  describe('templates', () => {
    it('should have unique IDs and iconNames', () => {
      const ids = CostTypeTemplates.templates.map((t) => t.id);
      const iconNames = CostTypeTemplates.templates.map((t) => t.iconName);

      expect(new Set(ids).size).toBe(5);
      expect(new Set(iconNames).size).toBe(5);
      expect(ids).toEqual(['1', '2', '3', '4', '5']);
      expect(iconNames).toEqual(['user', 'material_cost', 'equipment_cost', 'hard_hat', 'other_cost']);
    });

    it('should have sequential orders', () => {
      CostTypeTemplates.templates.forEach((template, index) => {
        expect(template.order).toBe(index + 1);
      });
    });

    it('should have valid cost categories', () => {
      const expectedCategories = [
        CostCategory.Labor,
        CostCategory.Material,
        CostCategory.Equipment,
        CostCategory.Subcontractor,
        CostCategory.Other,
      ];

      CostTypeTemplates.templates.forEach((template, index) => {
        expect(template.costCategory).toBe(expectedCategories[index]);
      });
    });

    it('should have correct adjustment methods and conversion flags per template', () => {
      const [labor, material, equipment, subcontractor, other] = CostTypeTemplates.templates;

      expect(labor.quantityAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(labor.costAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(labor.conversionFlags).toBe(CostTypeFlags.HasRate);

      expect(material.quantityAdjustmentMethod).toBe(AdjustmentMethod.MarkupPercent);
      expect(material.costAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(material.conversionFlags).toBe(
        CostTypeFlags.ConversionZeroIsOne |
          CostTypeFlags.ConversionDoNotRecalc |
          CostTypeFlags.QuantityIsNotTotalizable |
          CostTypeFlags.HasUnit
      );

      expect(equipment.quantityAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(equipment.costAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(equipment.conversionFlags).toBe(CostTypeFlags.HasRate);

      expect(subcontractor.quantityAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(subcontractor.costAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(subcontractor.conversionFlags).toBe(CostTypeFlags.None);

      expect(other.quantityAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(other.costAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(other.conversionFlags).toBe(CostTypeFlags.IsDefaultCostType);
    });

    it('should have correct display name codes per template', () => {
      const [labor, material, equipment, subcontractor, other] = CostTypeTemplates.templates;

      expect(labor.displayNameCode).toBe('Crew');
      expect(material.displayNameCode).toBe('Price Link');
      expect(equipment.displayNameCode).toBe('Fleet');
      expect(subcontractor.displayNameCode).toBe('');
      expect(other.displayNameCode).toBe('');
    });

    it('should have correct display names for Labor template', () => {
      const labor = CostTypeTemplates.templates[0];

      expect(labor.displayNameQuantity).toBe('Hours');
      expect(labor.displayNameRate).toBe('Rate');
      expect(labor.displayNameConversion).toBe('Productivity');
      expect(labor.displayNameConversionAdjusted).toBe('Productivity - Factored');
      expect(labor.displayNameQuantityAdjustment).toBe('Factor');
      expect(labor.displayNameQuantityAdjusted).toBe('Hours - Factored');
      expect(labor.displayNameUnit).toBe('');
      expect(labor.displayNameTotal).toBe('Total');
      expect(labor.displayNameTotalAdjusted).toBe('Total - Adjusted');
    });

    it('should have correct display names for Material template', () => {
      const material = CostTypeTemplates.templates[1];

      expect(material.displayNameQuantity).toBe('Quantity');
      expect(material.displayNameRate).toBe('Price');
      expect(material.displayNameConversion).toBe('Conversion');
      expect(material.displayNameConversionAdjusted).toBe('Conversion with Waste');
      expect(material.displayNameQuantityAdjustment).toBe('Waste');
      expect(material.displayNameQuantityAdjusted).toBe('Quantity with Waste');
      expect(material.displayNameUnit).toBe('Unit');
      expect(material.displayNameTotal).toBe('Total');
      expect(material.displayNameTotalAdjusted).toBe('Total - Adjusted');
    });

    it('should have empty display name fields for Other template', () => {
      const other = CostTypeTemplates.templates[4];

      expect(other.displayNameQuantity).toBe('');
      expect(other.displayNameRate).toBe('');
      expect(other.displayNameConversion).toBe('');
      expect(other.displayNameConversionAdjusted).toBe('');
      expect(other.displayNameQuantityAdjustment).toBe('');
      expect(other.displayNameQuantityAdjusted).toBe('');
      expect(other.displayNameUnit).toBe('');
      expect(other.displayNameCostAdjustment).toBe('Cost Adjustment');
      expect(other.displayNameTotal).toBe('Total');
    });
  });

  describe('getTemplates', () => {
    it('should return the same reference as templates and have 5 entries', () => {
      const templates = CostTypeTemplates.getTemplates();

      expect(templates).toBe(CostTypeTemplates.templates);
      expect(templates.length).toBe(5);
    });

    it('should return templates with required properties', () => {
      const templates = CostTypeTemplates.getTemplates();

      templates.forEach((template, index) => {
        expect(template).toHaveProperty('name');
        expect(template).toHaveProperty('iconName');
        expect(template).toHaveProperty('costCategory');
        expect(template).toHaveProperty('id', `${index + 1}`);
        expect(template).toHaveProperty('order', index + 1);
        expect(template).toHaveProperty('conversionFlags');
        expect(template).toHaveProperty('quantityAdjustmentMethod');
        expect(template).toHaveProperty('costAdjustmentMethod');
      });
    });

    it('should return templates in correct order with expected properties', () => {
      const templates = CostTypeTemplates.getTemplates();

      expect(templates[0].name).toBe('Labor');
      expect(templates[0].iconName).toBe('user');
      expect(templates[0].costCategory).toBe(CostCategory.Labor);

      expect(templates[1].name).toBe('Material');
      expect(templates[1].iconName).toBe('material_cost');
      expect(templates[1].costCategory).toBe(CostCategory.Material);

      expect(templates[2].name).toBe('Equipment');
      expect(templates[2].iconName).toBe('equipment_cost');
      expect(templates[2].costCategory).toBe(CostCategory.Equipment);

      expect(templates[3].name).toBe('Subcontractor');
      expect(templates[3].iconName).toBe('hard_hat');
      expect(templates[3].costCategory).toBe(CostCategory.Subcontractor);

      expect(templates[4].name).toBe('Other');
      expect(templates[4].iconName).toBe('other_cost');
      expect(templates[4].costCategory).toBe(CostCategory.Other);
    });
  });

  describe('getTemplates2', () => {
    it('should return the same templates reference as getTemplates', () => {
      const templates1 = CostTypeTemplates.getTemplates();
      const templates2 = CostTypeTemplates.getTemplates2();

      expect(templates1).toBe(templates2);
      expect(templates1.length).toBe(templates2.length);
    });
  });

  describe('matchTemplate', () => {
    it('should match Labor template when iconName is user', () => {
      const costType = new CostType();
      costType.iconName = 'user';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Labor');
      expect(matched.costCategory).toBe(CostCategory.Labor);
      expect(matched.id).toBe('1');
      expect(matched.order).toBe(1);
      expect(matched.iconName).toBe('user');
      expect(matched.conversionFlags).toBe(CostTypeFlags.HasRate);
      expect(matched.quantityAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
      expect(matched.costAdjustmentMethod).toBe(AdjustmentMethod.Multiply);
    });

    it('should return undefined when no template matches', () => {
      const costType = new CostType();
      costType.iconName = 'unknown_icon';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeUndefined();
    });

    it('should match Material template when CostTypeDto iconName is material_cost', () => {
      const dto = new CostTypeDto();
      dto.iconName = 'material_cost';

      const matched = CostTypeTemplates.matchTemplate(dto);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Material');
      expect(matched.costCategory).toBe(CostCategory.Material);
      expect(matched.id).toBe('2');
      expect(matched.order).toBe(2);
      expect(matched.conversionFlags).toBe(
        CostTypeFlags.ConversionZeroIsOne |
          CostTypeFlags.ConversionDoNotRecalc |
          CostTypeFlags.QuantityIsNotTotalizable |
          CostTypeFlags.HasUnit
      );
      expect(matched.quantityAdjustmentMethod).toBe(AdjustmentMethod.MarkupPercent);
    });

    it('should match Equipment template when iconName is equipment_cost', () => {
      const costType = new CostType();
      costType.iconName = 'equipment_cost';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Equipment');
      expect(matched.costCategory).toBe(CostCategory.Equipment);
      expect(matched.id).toBe('3');
    });

    it('should match Subcontractor template when iconName is hard_hat', () => {
      const costType = new CostType();
      costType.iconName = 'hard_hat';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Subcontractor');
      expect(matched.costCategory).toBe(CostCategory.Subcontractor);
      expect(matched.id).toBe('4');
    });

    it('should match Other template when iconName is other_cost', () => {
      const costType = new CostType();
      costType.iconName = 'other_cost';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Other');
      expect(matched.costCategory).toBe(CostCategory.Other);
      expect(matched.id).toBe('5');
    });
  });

  describe('getMockCostTypes', () => {
    it('should return 5 CostType instances', () => {
      const mockCostTypes = CostTypeTemplates.getMockCostTypes();

      expect(mockCostTypes.length).toBe(5);
      mockCostTypes.forEach((costType) => {
        expect(costType).toBeInstanceOf(CostType);
      });
    });

    it('should create mock cost types with sequential orders and IDs', () => {
      const mockCostTypes = CostTypeTemplates.getMockCostTypes();

      mockCostTypes.forEach((costType, index) => {
        expect(costType.order).toBe(index + 1);
        expect(costType.id).toBe(`${index + 1}`);
      });
    });

    it('should copy template properties to mock cost types for all templates', () => {
      const mockCostTypes = CostTypeTemplates.getMockCostTypes();

      mockCostTypes.forEach((costType, index) => {
        const template = CostTypeTemplates.templates[index];
        expect(costType.name).toBe(template.name);
        expect(costType.iconName).toBe(template.iconName);
        expect(costType.costCategory).toBe(template.costCategory);
        expect(costType.conversionFlags).toBe(template.conversionFlags);
        expect(costType.quantityAdjustmentMethod).toBe(template.quantityAdjustmentMethod);
        expect(costType.costAdjustmentMethod).toBe(template.costAdjustmentMethod);
      });
    });
  });

  describe('copyTemplate', () => {
    it('should copy primitive properties from template', () => {
      const target = {};
      const template = new CostTypeDto();
      template.code = 'test';
      template.iconName = 'test_icon';
      template.conversionFlags = CostTypeFlags.HasRate;

      CostTypeTemplates.copyTemplate(target, template);

      expect(target['code']).toBe('test');
      expect(target['iconName']).toBe('test_icon');
      expect(target['conversionFlags']).toBe(CostTypeFlags.HasRate);
    });

    it('should not copy excluded properties', () => {
      const target = {};
      const template = new CostTypeDto();
      template.name = 'Test Name';
      template.order = 10;
      template.id = '123';
      template.lastModified = new Date();

      CostTypeTemplates.copyTemplate(target, template);

      expect(target['name']).toBeUndefined();
      expect(target['order']).toBeUndefined();
      expect(target['id']).toBeUndefined();
      expect(target['lastModified']).toBeUndefined();
    });

    it('should not copy non-primitive types', () => {
      const target = {};
      const template: any = {
        code: 'test',
        objectProp: { nested: 'value' },
        arrayProp: [1, 2, 3],
      };

      CostTypeTemplates.copyTemplate(target, template);

      expect(target['code']).toBe('test');
      expect(target['objectProp']).toBeUndefined();
      expect(target['arrayProp']).toBeUndefined();
    });

    it('should not copy undefined values', () => {
      const target = {};
      const template: any = {
        code: 'valid',
        undefinedProp: undefined,
      };

      CostTypeTemplates.copyTemplate(target, template);

      expect(target['code']).toBe('valid');
      expect(target['undefinedProp']).toBeUndefined();
    });

    it('should not copy null values', () => {
      const target = {};
      const template: any = {
        code: 'valid',
        nullProp: null,
      };

      CostTypeTemplates.copyTemplate(target, template);

      expect(target['code']).toBe('valid');
      expect(target['nullProp']).toBeUndefined();
    });

    it('should copy boolean and number primitives from template', () => {
      const target = {};
      const template: any = {
        numericProp: 42,
        boolProp: true,
        zeroProp: 0,
        falseProp: false,
      };

      CostTypeTemplates.copyTemplate(target, template);

      expect(target['numericProp']).toBe(42);
      expect(target['boolProp']).toBe(true);
      expect(target['zeroProp']).toBe(0);
      expect(target['falseProp']).toBe(false);
    });
  });
});

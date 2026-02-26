import { CostTypeTemplates } from './cost-type-templates';
import { CostType } from './cost-type';
import { CostTypeDto } from './cost-type-dto';
import { CostCategory } from './cost-category';
import { AdjustmentMethod, CostTypeFlags } from '@hcworkspace/ecui/shared/cost-types/model';

describe('CostTypeTemplates', () => {
  describe('getTemplates', () => {
    it('should return array of 5 cost type templates', () => {
      const templates = CostTypeTemplates.getTemplates();

      expect(templates).toBeDefined();
      expect(templates.length).toBe(5);
    });

    it('should return templates with required properties', () => {
      const templates = CostTypeTemplates.getTemplates();

      templates.forEach(template => {
        expect(template).toHaveProperty('name');
        expect(template).toHaveProperty('iconName');
        expect(template).toHaveProperty('costCategory');
      });
    });

    it('should return templates in correct order', () => {
      const templates = CostTypeTemplates.getTemplates();

      expect(templates[0].name).toBe('Labor');
      expect(templates[1].name).toBe('Material');
      expect(templates[2].name).toBe('Equipment');
      expect(templates[3].name).toBe('Subcontractor');
      expect(templates[4].name).toBe('Other');
    });
  });

  describe('getTemplates2', () => {
    it('should return the same templates as getTemplates', () => {
      const templates1 = CostTypeTemplates.getTemplates();
      const templates2 = CostTypeTemplates.getTemplates2();

      expect(templates1).toEqual(templates2);
      expect(templates1.length).toBe(templates2.length);
    });
  });

  describe('matchTemplate', () => {
    it('should match template by iconName', () => {
      const costType = new CostType();
      costType.iconName = 'user';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Labor');
    });

    it('should return undefined when no template matches', () => {
      const costType = new CostType();
      costType.iconName = 'unknown_icon';

      const matched = CostTypeTemplates.matchTemplate(costType);

      expect(matched).toBeUndefined();
    });

    it('should work with CostTypeDto objects', () => {
      const dto = new CostTypeDto();
      dto.iconName = 'material_cost';

      const matched = CostTypeTemplates.matchTemplate(dto);

      expect(matched).toBeDefined();
      expect(matched.name).toBe('Material');
    });
  });

  describe('getMockCostTypes', () => {
    it('should return 5 CostType instances', () => {
      const mockCostTypes = CostTypeTemplates.getMockCostTypes();

      expect(mockCostTypes.length).toBe(5);
      mockCostTypes.forEach(costType => {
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

    it('should copy template properties to mock cost types', () => {
      const mockCostTypes = CostTypeTemplates.getMockCostTypes();
      const laborCostType = mockCostTypes[0];
      const laborTemplate = CostTypeTemplates.templates[0];

      expect(laborCostType.iconName).toBe(laborTemplate.iconName);
      expect(laborCostType.costCategory).toBe(laborTemplate.costCategory);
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
  });

  describe('templates array', () => {
    it('should have unique IDs and iconNames', () => {
      const ids = CostTypeTemplates.templates.map(t => t.id);
      const iconNames = CostTypeTemplates.templates.map(t => t.iconName);

      expect(new Set(ids).size).toBe(5);
      expect(new Set(iconNames).size).toBe(5);
    });

    it('should have sequential orders', () => {
      CostTypeTemplates.templates.forEach((template, index) => {
        expect(template.order).toBe(index + 1);
      });
    });

    it('should have valid cost categories', () => {
      const validCategories = [
        CostCategory.Labor,
        CostCategory.Material,
        CostCategory.Equipment,
        CostCategory.Subcontractor,
        CostCategory.Other,
      ];

      CostTypeTemplates.templates.forEach(template => {
        expect(validCategories).toContain(template.costCategory);
      });
    });
  });
});

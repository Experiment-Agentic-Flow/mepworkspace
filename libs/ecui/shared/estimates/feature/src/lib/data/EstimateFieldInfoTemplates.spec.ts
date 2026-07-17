import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DataEntryMode } from '@hcworkspace/ecui/utils-common-model';
import { CostItem } from './cost-item';
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { EstimateItem } from './estimate-item';
import { TypeId } from './TypeId';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('EstimateFieldInfoTemplates', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: TranslocoService, useValue: <any>{ translate() {} } }],
    }).compileComponents();
  });

  describe('templateFieldsTotalsPageRowItems cost-type predicates', () => {
    it('should expand the per-cost-category total columns via predicate functions, one per category', () => {
      const costTypeTemplates = EstimateFieldInfoTemplates.templateFieldsTotalsPageRowItems.filter(
        (t) => t.templateTableTypeId === TypeId.CostType
      );

      // five computed cost-category total columns: Labor, Material, Equipment, Subcontractor, Other
      expect(costTypeTemplates.length).toBe(5);

      // each uses a predicate function for templateTestProperty (not a string property name)
      costTypeTemplates.forEach((t) => expect(typeof t.templateTestProperty).toBe('function'));

      const matchCount = (category: CostCategory) =>
        costTypeTemplates.filter((t) => (t.templateTestProperty as (ct: any) => boolean)({ costCategory: category }))
          .length;

      expect(matchCount(CostCategory.Labor)).toBe(1);
      expect(matchCount(CostCategory.Material)).toBe(1);
      expect(matchCount(CostCategory.Equipment)).toBe(1);
      expect(matchCount(CostCategory.Subcontractor)).toBe(1);
      expect(matchCount(CostCategory.Other)).toBe(1);
    });
  });

  describe('translateDisplayNames', () => {
    it('should replace [[wbsTypeName]] with {{name}} when typeId is EstimateItem and fieldName starts with wbsItemsByCode', () => {
      const trans = TestBed.inject(TranslocoService);
      jest.spyOn(trans, 'translate').mockReturnValue('[[wbsTypeName]] Total' as any);

      const result = EstimateFieldInfoTemplates.translateDisplayNames(
        TypeId.EstimateItem,
        trans,
        'wbsItemsByCode.{{code}}.total'
      );

      expect(result).toBe('{{name}} Total');
      expect(trans.translate).toHaveBeenCalledWith('fieldDisplayNames.estimateItem.wbsItem_total');
    });

    it('should replace [[costTypeName]] with {{name}} when typeId is TotalsPageRowItem and fieldName starts with calculatedTotalsByCostTypeCode', () => {
      const trans = TestBed.inject(TranslocoService);
      jest.spyOn(trans, 'translate').mockReturnValue('[[costTypeName]] Quantity' as any);

      const result = EstimateFieldInfoTemplates.translateDisplayNames(
        TypeId.TotalsPageRowItem,
        trans,
        'calculatedTotalsByCostTypeCode.{{code}}.quantity'
      );

      expect(result).toBe('{{name}} Quantity');
      expect(trans.translate).toHaveBeenCalledWith(
        'fieldDisplayNames.totalsPageRowItem.calculatedByCostTypeCode_quantity'
      );
    });

    it('should use wbsItem prefix and return translated name without [[ substitution when typeId is WbsItem', () => {
      const trans = TestBed.inject(TranslocoService);
      jest.spyOn(trans, 'translate').mockReturnValue('WBS Field Name' as any);

      const result = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, trans, 'any');

      expect(result).toBe('WBS Field Name');
      expect(trans.translate).toHaveBeenCalledWith('fieldDisplayNames.wbsItem.any');
    });

    it('should return original fieldName when translocoService is undefined', () => {
      const result = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, undefined, 'someFieldName');

      expect(result).toBe('someFieldName');
    });

    it('should use wbsItem_ key when wbsItemsByCode fieldName has exactly 2 path parts', () => {
      const trans = TestBed.inject(TranslocoService);
      jest.spyOn(trans, 'translate').mockReturnValue('WBS Item' as any);

      const result = EstimateFieldInfoTemplates.translateDisplayNames(
        TypeId.EstimateItem,
        trans,
        'wbsItemsByCode.{{code}}'
      );

      expect(result).toBe('WBS Item');
      expect(trans.translate).toHaveBeenCalledWith('fieldDisplayNames.estimateItem.wbsItem_');
    });
  });

  describe('getTemplateFieldsEstimateItems', () => {
    it('should exclude isActive field when Alternates are disabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(true, false);
      const disabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(false, false);

      expect(disabledTemplates.length).toBe(baseTemplates.length - 1);

      const isActiveField = disabledTemplates.find(
        (template) => template.fieldInfo.fieldName === EstimateItem.nameof('isActive')
      );
      expect(isActiveField).toBeUndefined();
    });

    it('should return all template fields when Alternates and equipment fleet tables are enabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
      const allTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(true, true);

      expect(allTemplates.length).toBe(baseTemplates.length);
      expect(allTemplates).toBe(baseTemplates);
    });

    it('should exclude equipment fleet table templates when the feature flag is disabled', () => {
      const disabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(false, false);
      const enabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(false, true);

      expect(enabledTemplates.length).toBe(disabledTemplates.length + 4);
      expect(
        disabledTemplates.filter((template) =>
          template.fieldInfo.fieldName.endsWith(`.${CostItem.nameof('nameFromCode')}`)
        ).length
      ).toBe(1);
      expect(
        enabledTemplates.filter((template) =>
          template.fieldInfo.fieldName.endsWith(`.${CostItem.nameof('nameFromCode')}`)
        ).length
      ).toBe(2);
      expect(
        disabledTemplates.filter((template) =>
          template.fieldInfo.fieldName.endsWith(`.${CostItem.nameof('rateTableName')}`)
        ).length
      ).toBe(1);
      expect(
        enabledTemplates.filter((template) =>
          template.fieldInfo.fieldName.endsWith(`.${CostItem.nameof('rateTableName')}`)
        ).length
      ).toBe(2);
    });
  });
});

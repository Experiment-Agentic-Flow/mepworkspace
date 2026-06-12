import { waitForAsync, TestBed } from "@angular/core/testing";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { DataEntryMode } from "@hcworkspace/ecui/utils-common-model";
import { CostItem } from './cost-item';
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { EstimateItem } from './estimate-item';
import { TypeId } from './TypeId';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';

describe('EstimateFieldInfoTemplates', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: TranslocoService, useValue: <any>{translate() {}} }
      ]
    }).compileComponents();
  });

  describe('templateFieldsTotalsPageRowItems cost-type predicates', () => {
    it('should expand the per-cost-category total columns via predicate functions, one per category', () => {
      const costTypeTemplates = EstimateFieldInfoTemplates.templateFieldsTotalsPageRowItems
        .filter(t => t.templateTableTypeId === TypeId.CostType);

      // five computed cost-category total columns: Labor, Material, Equipment, Subcontractor, Other
      expect(costTypeTemplates.length).toBe(5);

      // each uses a predicate function for templateTestProperty (not a string property name)
      costTypeTemplates.forEach(t => expect(typeof t.templateTestProperty).toBe('function'));

      const matchCount = (category: CostCategory) =>
        costTypeTemplates.filter(t => (t.templateTestProperty as (ct: any) => boolean)({ costCategory: category })).length;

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

      const result = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, trans, 'wbsItemsByCode.{{code}}.total');

      expect(result).toBe('{{name}} Total');
      expect(trans.translate).toHaveBeenCalledWith('fieldDisplayNames.estimateItem.wbsItem_total');
    });

    it('should replace [[costTypeName]] with {{name}} when typeId is TotalsPageRowItem and fieldName starts with calculatedTotalsByCostTypeCode', () => {
      const trans = TestBed.inject(TranslocoService);
      jest.spyOn(trans, 'translate').mockReturnValue('[[costTypeName]] Quantity' as any);

      const result = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageRowItem, trans, 'calculatedTotalsByCostTypeCode.{{code}}.quantity');

      expect(result).toBe('{{name}} Quantity');
      expect(trans.translate).toHaveBeenCalledWith('fieldDisplayNames.totalsPageRowItem.calculatedByCostTypeCode_quantity');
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

      const result = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, trans, 'wbsItemsByCode.{{code}}');

      expect(result).toBe('WBS Item');
      expect(trans.translate).toHaveBeenCalledWith('fieldDisplayNames.estimateItem.wbsItem_');
    });
  });

  describe('getTemplateFieldsEstimateItems', () => {
    it('should exclude LabEq fields and change code field dataEntryMode to TextInput when labor rate tables are disabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
      const disabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(false, true);

      const fieldSuffixes = [
        CostItem.nameof('nameFromCode'),
        CostItem.nameof('rateTableDatabaseName'),
        CostItem.nameof('rateTableName'),
        CostItem.nameof('rateTableColumnName')
      ];

      const baseLabEqCount = baseTemplates.filter(template =>
        fieldSuffixes.some(suffix => template.fieldInfo.fieldName.endsWith(`.${suffix}`))
      ).length;

      expect(disabledTemplates.length).toBe(baseTemplates.length - baseLabEqCount);

      // Verify LabEq fields are not present
      const labEqField = disabledTemplates.find(template =>
        fieldSuffixes.some(suffix => template.fieldInfo.fieldName.endsWith(`.${suffix}`))
      );
      expect(labEqField).toBeUndefined();

      // Verify code field gets TextInput mode (was AutoComplete)
      const codeFieldPath = `${EstimateItem.nameof('costItemsByCode')}.{{code}}.${CostItem.nameof('code')}`;
      const codeField = disabledTemplates.find(template => template.fieldInfo.fieldName === codeFieldPath);
      expect(codeField?.fieldInfo.dataEntryMode).toBe(DataEntryMode.TextInput);
    });

    it('should exclude isActive field when Alternates are disabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
      const disabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(true, false);

      expect(disabledTemplates.length).toBe(baseTemplates.length - 1);

      const isActiveField = disabledTemplates.find(template =>
        template.fieldInfo.fieldName === EstimateItem.nameof('isActive')
      );
      expect(isActiveField).toBeUndefined();
    });

    it('should return all template fields when both laborRateTables and Alternates are enabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
      const allTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(true, true);

      expect(allTemplates.length).toBe(baseTemplates.length);
      expect(allTemplates).toBe(baseTemplates);
    });
  });
});

import { waitForAsync, TestBed } from "@angular/core/testing";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { DataEntryMode } from "@hcworkspace/ecui/utils-common-model";
import { CostItem } from './CostItem';
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { EstimateItem } from './EstimateItem';
import { TypeId } from './TypeId';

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

    it('translateDisplayNames', () => {
        const trans = TestBed.inject(TranslocoService);
        expect(trans).toBeDefined();
        // Translate wbsItemsByCode.{{code}}.total to '[[wbsTypeName]] Total'
        spyOn(trans, 'translate').and.returnValue('[[wbsTypeName]] Total' as any);
        // Further to '{{name}} Total'
        expect(EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, trans, 'wbsItemsByCode.{{code}}.total')).toBe('{{name}} Total');
        
        // else path
        EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageRowItem, trans, 'calculatedTotalsByCostTypeCode.{{code}}.quantity');
        EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, trans, 'any');
        EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, undefined, 'any');
    });

    it('getTemplateFieldsEstimateItems excludes LabEq fields when disabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
      const disabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(false, true);

      const fieldSuffixes = [
        CostItem.nameof('labEqCrewName'),
        CostItem.nameof('labEqDatabaseName'),
        CostItem.nameof('labEqRateTableName'),
        CostItem.nameof('labEqRateTableColumnName')
      ];

      const baseLabEqCount = baseTemplates.filter(template =>
        fieldSuffixes.some(suffix => template.fieldInfo.fieldName.endsWith(`.${suffix}`))
      ).length;

      expect(disabledTemplates.length).toBe(baseTemplates.length - baseLabEqCount);

      const codeFieldPath = `${EstimateItem.nameof('costItemsByCode')}.{{code}}.${CostItem.nameof('code')}`;
      const codeField = disabledTemplates.find(template => template.fieldInfo.fieldName === codeFieldPath);
      expect(codeField?.fieldInfo.dataEntryMode).toBe(DataEntryMode.TextInput);
    });

    it('getTemplateFieldsEstimateItems excludes isActive field when Alternates are disabled', () => {
      const baseTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
      const disabledTemplates = EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(true, false);

      expect(disabledTemplates.length).toBe(baseTemplates.length - 1); // isActive field removed
    });
 })
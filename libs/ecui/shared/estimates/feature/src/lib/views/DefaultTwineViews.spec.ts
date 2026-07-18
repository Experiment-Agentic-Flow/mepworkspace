import { DefaultTwineViews } from './DefaultTwineViews';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { EstimateFieldsLoader } from '../data/EstimateFieldsLoader';
import { EstimateFieldInfoTemplates } from '../data/EstimateFieldInfoTemplates';
import { FieldPath, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { TestBed } from '@angular/core/testing';
import { Estimate } from '../data/estimate';
import { WbsType } from '../data/WbsType';
import { CostType } from '../data/cost-type';
import { EstimateDataSource } from '../data/estimate-data-source';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { ViewColumnInfo, GroupMode, ViewInfoKeys } from '@hcworkspace/ecui/ui-common';
import { TotalsPageRowItemType } from '../data/totals-page-row-item';
import { TypeId } from '../data/TypeId';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { EstimateViewSortOrGroup } from './EstimateViewSortOrGroup';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { EstimateItem } from '../data/estimate-item';
import { CostItem } from '../data/cost-item';

describe('DefaultTwineViews', () => {
  let defaultTwineViews: DefaultTwineViews;
  let allFields: FieldInfo[];
  let keyWbsType: WbsType;
  let wbsTypes: WbsType[];
  let costTypes: CostType[];
  let estimate: Estimate;
  let laborCostType: CostType;
  let matCostType: CostType;
  let equipCostType: CostType;
  let subsCostType: CostType;
  let otherCostType: CostType;
  let laborUnitCostFieldName: string;
  let matUnitCostFieldName: string;
  let equipUnitCostFieldName: string;
  let subsUnitCostFieldName: string;
  let otherUnitCostFieldName: string;

  const formulaRepositoryStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    },
  };

  const formulaServiceStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        FormulasModule,
      ],
      providers: [
        TranslocoHelper.provide(),
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        {
          provide: LaborEquipDatabasesConfig,
          useValue: { laborEquipDatabasesURI: 'http://localhost:49792/laborequipdatabases' },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    wbsTypes = estimate.wbsTypes.getAll();

    costTypes = estimate.costTypes.getAll();
    costTypes.sort((a, b) => a.order - b.order);
    keyWbsType = estimate.wbsTypes.getAll()[0];

    const translation = TestBed.inject(TranslocoService);
    allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(
      translation,
      EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(),
      costTypes,
      wbsTypes
    );

    laborCostType = costTypes.find((ct) => ct.isLaborCostType);
    matCostType = costTypes.find((ct) => ct.isMaterialCostType);
    equipCostType = costTypes.find((ct) => ct.isEquipmentCostType);
    subsCostType = costTypes.find((ct) => ct.isSubcontractorCostType);
    otherCostType = costTypes.find((ct) => ct.isOtherCostType);

    laborUnitCostFieldName =
      FieldPath.nameof<EstimateItem>('costItemsByCode') +
      '.' +
      laborCostType.code +
      '.' +
      FieldPath.nameof<CostItem>('unitCost');
    matUnitCostFieldName =
      FieldPath.nameof<EstimateItem>('costItemsByCode') +
      '.' +
      matCostType.code +
      '.' +
      FieldPath.nameof<CostItem>('unitCost');
    equipUnitCostFieldName =
      FieldPath.nameof<EstimateItem>('costItemsByCode') +
      '.' +
      equipCostType.code +
      '.' +
      FieldPath.nameof<CostItem>('unitCost');
    subsUnitCostFieldName =
      FieldPath.nameof<EstimateItem>('costItemsByCode') +
      '.' +
      subsCostType.code +
      '.' +
      FieldPath.nameof<CostItem>('unitCost');
    otherUnitCostFieldName =
      FieldPath.nameof<EstimateItem>('costItemsByCode') +
      '.' +
      otherCostType.code +
      '.' +
      FieldPath.nameof<CostItem>('unitCost');

    defaultTwineViews = new DefaultTwineViews(translation, allFields, [], [], costTypes, keyWbsType);
  });

  describe('component creation', () => {
    it('should be created w/ fields', () => {
      // COVERAGE_ONLY
      expect(defaultTwineViews).toBeTruthy();
      expect(allFields.length).toBeGreaterThan(2);

      const takeoffView = defaultTwineViews.getViewById(ViewInfoKeys.Takeoff);

      // As a spot check, make sure all the unitcosts columns for all the cost types are present
      expect(takeoffView.columns.find((c) => c.fieldName === laborUnitCostFieldName)).toBeTruthy();
      expect(takeoffView.columns.find((c) => c.fieldName === matUnitCostFieldName)).toBeTruthy();
      expect(takeoffView.columns.find((c) => c.fieldName === equipUnitCostFieldName)).toBeTruthy();
      expect(takeoffView.columns.find((c) => c.fieldName === subsUnitCostFieldName)).toBeTruthy();
      expect(takeoffView.columns.find((c) => c.fieldName === otherUnitCostFieldName)).toBeTruthy();
    });
  });

  describe('createLaborView', () => {
    it('should create labor view', () => {
      // COVERAGE_ONLY
      const lv = defaultTwineViews.createLaborView();
      expect(lv).toBeTruthy();
    });
  });

  // TODO: Uncomment when needed
  /*it('should create Other view', () => {
        const view = defaultTwineViews.createOtherView();
        expect(view).toBeTruthy();
    });*/

  describe('createMaterialView', () => {
    it('should create mat view', () => {
      // COVERAGE_ONLY
      const view = defaultTwineViews.createMaterialView();
      expect(view).toBeTruthy();
    });
  });

  describe('createEquipmentView', () => {
    it('should create equip view', () => {
      // COVERAGE_ONLY
      const view = defaultTwineViews.createEquipmentView();
      expect(view).toBeTruthy();
    });
  });

  describe('createUnitCostsView', () => {
    it('should create Unit Prices view', () => {
      // COVERAGE_ONLY
      const view = defaultTwineViews.createUnitCostsView();
      expect(view).toBeTruthy();
    });
  });

  describe('createTakeoffView', () => {
    it('should create takeoff view', () => {
      // COVERAGE_ONLY
      const view = defaultTwineViews.createTakeoffView();
      expect(view).toBeTruthy();
    });
  });

  describe('createIncompleteItemsView', () => {
    it('should create Incomplete view', () => {
      // COVERAGE_ONLY
      const lv = defaultTwineViews.createIncompleteItemsView();
      expect(lv).toBeTruthy();
    });
  });

  describe('createAllDetailsView', () => {
    it('should createAllDetailsView', () => {
      // COVERAGE_ONLY
      const lv = defaultTwineViews.createAllDetailsView();
      expect(lv).toBeTruthy();
    });
  });

  describe('createLedgerTotalsPageView', () => {
    it('should create the ledger view keyed as TotalsPageLedger', () => {
      const view = defaultTwineViews.createLedgerTotalsPageView();

      expect(view).toBeTruthy();
      expect(view.key).toBe(ViewInfoKeys.TotalsPageLedger);
      expect(view.id).toBe(ViewInfoKeys.TotalsPageLedger);
      expect(view.viewRecTypeId).toBe(TypeId.TotalsPageRowItem);
    });
  });

  describe('createTabularTotalsPageView', () => {
    it('should create the tabular view keyed as TotalsPage', () => {
      const view = defaultTwineViews.createTabularTotalsPageView();

      expect(view).toBeTruthy();
      expect(view.key).toBe(ViewInfoKeys.TotalsPage);
      expect(view.id).toBe(ViewInfoKeys.TotalsPage);
    });

    it('should define one row-formatting rule per computed tabular row type with the expected formats', () => {
      const view = defaultTwineViews.createTabularTotalsPageView();

      expect(view.rowFormattingRules.length).toBe(5);

      const formatFor = (type: TotalsPageRowItemType) =>
        view.rowFormattingRules.find((r) => r.conditions[0].value === type)?.format;

      expect(formatFor(TotalsPageRowItemType.TabularPercentOfNetCosts)).toBe('P1:Z-');
      expect(formatFor(TotalsPageRowItemType.TabularPercentOfGrandCosts)).toBe('P1:Z-');
      expect(formatFor(TotalsPageRowItemType.TabularNetCostsPerUnit)).toBe('N2:Z-');
      expect(formatFor(TotalsPageRowItemType.TabularGrandCostsPerUnit)).toBe('N2:Z-');
      expect(formatFor(TotalsPageRowItemType.TabularHours)).toBe('N0:Z-');
    });

    it('should scope every row-formatting rule to the cost-type and total columns', () => {
      const view = defaultTwineViews.createTabularTotalsPageView();

      view.rowFormattingRules.forEach((rule) => {
        expect(rule.matchColumnFieldNames.length).toBe(2);
      });
    });
  });

  describe('general', () => {
    it('should create group sort with WBS heading totals and unassigned field when field is a WBS item field', () => {
      // COVERAGE_ONLY
      const fieldName = 'wbsItemsByCode.UniFormat_3#UniFormat.code';
      const col = new ViewColumnInfo(fieldName, 'UniFormat Code', DataType.String);
      const sort = EstimateViewSortOrGroup.createGroupOrSortHeadingTotals(col, undefined, true);

      expect(sort).toBeTruthy();
      expect(sort.fieldName).toBe(fieldName);
      expect(sort.grouping).toBe(GroupMode.HeadTotals);
      expect(sort.groupHeadDescripOrName).toBeTruthy();
      expect(sort.groupHeadDescripOrName.fieldNameTestUnassigned).toBeTruthy();
      expect(sort.groupHeadDescripOrName.fieldNameTestUnassigned).toContain('wbsItemsByCode.UniFormat_3#UniFormat');
      expect(sort.groupHeadDescripOrName.fieldNameTestUnassigned).toContain('isUnassignedWbsItem');
    });
  });
});

import { DefaultTwineViews } from './DefaultTwineViews';
import { FieldInfo } from "@hcworkspace/ecui/utils-common";
import { EstimateFieldsLoader } from '../data/EstimateFieldsLoader';
import { EstimateFieldInfoTemplates } from '../data/EstimateFieldInfoTemplates';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataType } from "@hcworkspace/ecui/utils-common";
import { TestBed, waitForAsync } from '@angular/core/testing';
import { Estimate } from "../data/Estimate";
import { WbsType } from '../data/WbsType';
import { CostType } from '../data/CostType';
import { WbsItemFlags } from '../data/WbsItemFlags';
import { EstimateDataSource } from '../data/EstimateDataSource';
import { TranslocoService, TranslocoTestingModule, } from '@ngneat/transloco';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { ViewColumnInfo } from '../../../../../../ui-common/src/lib/components/spreadsheet/view/view.module';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaDto} from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasModule } from "@hcworkspace/ecui/shared/formulas/feature";
import { EstimateViewSortOrGroup } from './EstimateViewSortOrGroup';
import { WbsItem } from '../data/WbsItem';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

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

    const formulaRepositoryStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
    };

    const formulaServiceStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
    };

    beforeEach(async() => {
      await TestBed.configureTestingModule({
        imports: [
            RouterTestingModule,
            TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
            TranslocoLocaleModule,
            StoreModule.forRoot({}),
            EffectsModule.forRoot([]),
            FormulasModule
        ],
        providers: [TranslocoHelper.provide(),
                { provide: FormulaService, useFactory: () => formulaServiceStub },
            { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
            { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
        ]
        }).compileComponents();
    });

    beforeEach(() => {
        estimate = new Estimate("@test", "test estimate");
        EstimateDataSource.buildMockEstimate(estimate);

        wbsTypes = estimate.wbsTypes.getAll();

        costTypes = estimate.costTypes.getAll();
        costTypes.sort((a,b) => a.order-b.order);        
        keyWbsType = estimate.wbsTypes.getAll()[0];
        spyOn(FieldUtils, 'resolveFieldNameCurlyKeys').and.returnValue("" as any);

        const translation = TestBed.inject(TranslocoService);
        allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(translation, EstimateFieldInfoTemplates.getTemplateFieldsEstimateItems(), costTypes, wbsTypes);

        laborCostType = costTypes.firstOrDefault(ct => ct.isLaborCostType);
        matCostType = costTypes.firstOrDefault(ct => ct.isMaterialCostType);
        equipCostType = costTypes.firstOrDefault(ct => ct.isEquipmentCostType);
        subsCostType = costTypes.firstOrDefault(ct => ct.isSubcontractorCostType);
        otherCostType = costTypes.firstOrDefault(ct => ct.isOtherCostType);

        defaultTwineViews = new DefaultTwineViews(translation, allFields, [], [], costTypes, keyWbsType);
    });

    it('should be created w/ fields', () => {
        expect(defaultTwineViews).toBeTruthy();
        expect(allFields.length).toBeGreaterThan(2);
    });

    it('should create labor view', () => {
        const lv = defaultTwineViews.createLaborView();
        expect(lv).toBeTruthy();

        /*const costType = laborCostType;
        const columnNames: string[] = [
            EstimateItem.composeWbsItemFieldName(keyWbsType, CostItem.nameof("code")),
            //EstimateItem.nameof("code"),
            EstimateItem.nameof("description"),
            EstimateItem.nameof("takeoffQuantity"),
            EstimateItem.nameof("takeoffUnit"),

            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("conversion")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("quantity")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("rate")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("unitCost")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("total")),
        ];*/

        // for (let ix = 0; ix < columnNames.length; ++ix) {
        //     let name = columnNames[ix];
        //     let nameInView = lv.columns[ix].fieldName;
        //     console.log(name+" "+nameInView);
        //     expect(nameInView == name).toBeTruthy();
        // }

        // TODO: and so on
    });

    // TODO: Uncomment when needed
    /*it('should create Other view', () => {
        const view = defaultTwineViews.createOtherView();
        expect(view).toBeTruthy();
    });*/

    it('should create mat view', () => {
        const view = defaultTwineViews.createMaterialView();
        expect(view).toBeTruthy();
    });

    it('should create equip view', () => {
        const view = defaultTwineViews.createEquipmentView();
        expect(view).toBeTruthy();
    });

    it('should create Unit Prices view', () => {
        const view = defaultTwineViews.createUnitCostsView();
        expect(view).toBeTruthy();
    });

    it('should create takeoff view', () => {
        const view = defaultTwineViews.createTakeoffView();
        expect(view).toBeTruthy();
    });

    it('should create Incomplete view', () => {
        const lv = defaultTwineViews.createIncompleteItemsView();
        expect(lv).toBeTruthy();
    });

    it('should createAllDetailsView', () => {
        const lv = defaultTwineViews.createAllDetailsView();
        expect(lv).toBeTruthy();
    });

    it('Coverage for others', () => {
        const col = new ViewColumnInfo('wbsItemsByCode.UniFormat_3#UniFormat.code', 'UniFormat Code', DataType.String);
        const sort = EstimateViewSortOrGroup.createGroupOrSortHeadingTotals(col, undefined, true);

        const wbs = new WbsItem('eid', 'id');
        wbs.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;
        expect(sort.groupHeadDescripOrName.fieldNameTestUnassigned).toBeTruthy();
        // expect(sort.groupHeadDescripOrName.testUnassigned(false)).toBeTruthy();
        // expect(sort.groupHeadDescripOrName.testUnassigned(true)).toBeFalsy();
    })
});

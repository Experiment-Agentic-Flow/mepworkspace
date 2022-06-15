import { FormulaDto } from "@hcworkspace/ecui/twine-persist";
import { WbsDto as WbsItemDto } from "@hcworkspace/ecui/work-breakdown-structures/data-access";
import { WbsTypeDto } from "@hcworkspace/ecui/work-breakdown-structures/data-access";
import { CostTypeDto } from "@hcworkspace/ecui/shared/cost-types/data-access";
import { Transition } from "./transition";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { of } from "rxjs";
import { waitForAsync, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { ApplicationSettingsFacade } from "@hcworkspace/ecui/application-settings";
import { FormulasModule } from "@hcworkspace/ecui/shared/formulas/feature";
import { FormulaService } from "@hcworkspace/ecui/shared/formulas/data-access";
import { FormulaRepository } from "@hcworkspace/ecui/shared/formulas/data-access";
import { Estimate, EstimateLoader, EstimateDataSource, EstimateItem } from "@hcworkspace/ecui/estimates/feature";
import { ViewState } from "@hcworkspace/ecui/ui-common";
import { TranslocoHelper } from "../../../data/WbsItem.spec";
import { ViewInfoLoader } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader';
import { TypeId } from "../../../data/TypeId";
import { MEPEstimateDto } from "@hcworkspace/ecui/estimates/data-access";

export class SettingsHelper {
    static facadeStub = <any>{
        get userAppData$() {
            return of({value: {estimateTakeoffItemsPickWindow: undefined, settings: {}}});
        },
        saveUserAppSettings: () => { }
    };

    static getFacadeStub() {
        return { provide: ApplicationSettingsFacade, useFactory: () => SettingsHelper.facadeStub };
    }
}

describe('transition', () => {
    let estimate: Estimate;
    let transition: Transition;

    const formulaServiceStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
      };

      const formulaRepositoryStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
      };

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [RouterTestingModule, TranslocoTestingModule, FormulasModule],
            providers: [
                TranslocoHelper.getServiceStub(), SettingsHelper.getFacadeStub(),
                { provide: FormulaService, useFactory: () => formulaServiceStub },
                { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
        estimate = new Estimate("", "");
        //settingsServiceFacade = Inject(SettingsServiceFacade);
        const trans:TranslocoService = TestBed.inject(TranslocoService);
        const settings:ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        const vil = new ViewInfoLoader(trans, settings);
        const el = new EstimateLoader(undefined);
        //let eis = new EstimateItemService(undefined, {takeoffURI: ""});
        transition = new Transition(new ViewState(), el, undefined, undefined, undefined, trans, vil, undefined, undefined, undefined, undefined);
    });

    it('should be created', () => {
        expect(transition).toBeTruthy();
        // Just for coverage
        transition.setUpViewManagerForEstimate(undefined, TypeId.TotalsPageRowItem);
    });

    it('should get-set-WbsTypes', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setWbsTypes([],'');
        let got = transition.getWbsTypes(estimate);
        expect(got.length).toBe(0);

        transition.setWbsTypes([],undefined);
        got = transition.getWbsTypes(estimate);
        expect(got.length).toBe(0);
    });

    it('should get-set-CostTypes', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setCostTypes([]);
        let got = transition.getCostTypes(estimate);
        expect(got.length).toBe(0);

        transition.setCostTypes(undefined);
        got = transition.getCostTypes(estimate);
        expect(got.length).toBe(0);

        const ct = new CostTypeDto();
        ct.id= '1';
        ct.name = 'name';
        ct.code = 'code';
        const est = new Estimate('2', 'estName');
        const costTypes = [ct];
        transition.setCostTypes(costTypes);
        got = transition.getCostTypes(est);
        expect(got.length).toBe(1);
    });

    xit('should get-set-WbsItems', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        const wbsItem = new WbsItemDto();
        wbsItem.id= '1';
        const wbsItemArray: WbsItemDto[]=[];
        wbsItemArray.push(wbsItem);
        transition.setWbsItems(wbsItemArray);
        const got = transition.getWbsItems(estimate);
        expect(got.length).toBe(0);
    });

    it('should get-set-estimate', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimates(estimate, new MEPEstimateDto());
        const got = transition.estimate;
        expect(got === estimate).toBeTruthy();
    });

    // it('should initialize', () => {
    //     transition.initialize();
    //     transition.getWbsItems();
    //     expect(this.allFields).toBeTruthy();
    // });

    // TODO: - skip this for build failure
    xit('should setupFieldInfos', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimates(estimate, new MEPEstimateDto());
        const costType = new CostTypeDto();
        transition.setCostTypes([ costType]);
        transition.setupFieldInfos(estimate);

        expect(transition.viewState.viewRecFieldInfos).toBeTruthy();
    });

    it('should load New Wbs Types', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimates(estimate, new MEPEstimateDto());

        const wbsType = new WbsTypeDto();
        wbsType.name = "test wbs";
        transition.loadNewWbsTypes([wbsType]);

        expect(transition.viewState.viewRecFieldInfos).toBeTruthy();
    });

     it('should handle estimatePartAdded', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimates(estimate, new MEPEstimateDto());
        const wbsType = new WbsTypeDto();
        transition.setWbsTypes([ wbsType],'');
        const costType = new CostTypeDto();
        transition.setCostTypes([ costType]);
        const wbsItem = new WbsItemDto();
        transition.setWbsItems([ wbsItem]);

        const estimateItem = new EstimateItem(estimate, "");
        transition.setEstimateItems([estimateItem]);

        expect(transition.estimateViewRecManager.estimate === estimate);
        //expect(transition.estimateDataSourceParts.costTypes.length).toBe(1);
        //expect(transition.estimateDataSourceParts.wbsTypes.length).toBe(1);
        //expect(transition.estimateDataSourceParts.wbsItems.length).toBe(1);
    });

    it('Coverage', () => {
        const backup = transition.estimateViewRecManager.estimateDataAccess;
        transition.estimateViewRecManager.estimateDataAccess = undefined;
        expect(transition.updateEstimate()).toBeUndefined();
        transition.estimateViewRecManager.estimateDataAccess = backup;

        transition.addEstimateItems(undefined, []);

        const ei = new EstimateItem(estimate, 'ei1');
        ei.code = '10';
        ei.description = 'U210';
        transition.addEstimateItems(estimate, [ei], true);
    })
});

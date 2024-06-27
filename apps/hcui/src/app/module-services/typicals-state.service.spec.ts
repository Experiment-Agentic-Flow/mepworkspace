import { TestBed } from "@angular/core/testing";
import { HcuiEstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { WbsFacade } from "@hcworkspace/hcui/wbs/data-access";
import { ApplicationSettingsFacade } from "@hcworkspace/shared/application-settings/data-access";
import { TypicalsStateApiService } from './typicals-state.service';
import { EMPTY, of } from "rxjs";
import { DiscriminatorIndustry, Region } from "@hcworkspace/data-models/estimate-models";

describe('TypicalsStateService', () => {

    const appSettingsFacadeStub = <any>{
        applicationSettings$: EMPTY,
    };

    const estimatesFacadeStub = <any>{
        selectedEstimate$: EMPTY,
        wbsTreeList$: EMPTY,
    };

    const wbsFacadeStub = <any>{
        getCompanyCategoriesWithoutTier() { },
    };


    beforeEach(() =>
        TestBed.configureTestingModule({
            providers: [
                TypicalsStateApiService,
                {
                    provide: ApplicationSettingsFacade,
                    useFactory: () => appSettingsFacadeStub,
                },
                {
                    provide: HcuiEstimatesFacade,
                    useFactory: () => estimatesFacadeStub,
                },
                {
                    provide: WbsFacade,
                    useFactory: () => wbsFacadeStub,
                },
            ],
        })
    );

    it('should return applicationSettings$ from ApplicationSettingsFacade', () => {
        const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacade.applicationSettings$ = of(<any>{
            region: 'NA' as Region
        });

        const subject: TypicalsStateApiService = TestBed.inject(TypicalsStateApiService);

        const emit = [];
        subject.companySettings$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(<any>{ region: 'NA' });
    });

    it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
        const estimate = <any>{
            id: 'id',
            name: 'name',
        };
        const estimatesFacadeStub = TestBed.inject(HcuiEstimatesFacade);
        estimatesFacadeStub.selectedEstimate$ = of(estimate);

        const subject: TypicalsStateApiService = TestBed.inject(TypicalsStateApiService);

        const emit = [];
        subject.selectedEstimate$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(estimate);
    });

    it('should set estimateWbsTreeList$ with then wbsTreeList$ from EstimatesFacade', () => {
        const wbsTreeList = <any>[
            {
                id: 'treeId1',
                name: 'treeName1',
            }, {
                id: 'treeId2',
                name: 'treeName2',
            }];

        const estimatesFacadeStub = TestBed.inject(HcuiEstimatesFacade);
        estimatesFacadeStub.wbsTreeList$ = of(wbsTreeList);

        const subject: TypicalsStateApiService = TestBed.inject(TypicalsStateApiService);

        const emit = [];
        subject.estimateWbsTreeList$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(wbsTreeList);
    });

    it('should call getCompanyCategoriesWithoutTier from WbsFacade', () => {
        const subject: TypicalsStateApiService = TestBed.inject(TypicalsStateApiService);
        const wbsFacade = TestBed.inject(WbsFacade);
        const spy = spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier');

        const region = 'NA' as Region;
        const companyIndustries = [DiscriminatorIndustry.Electrical];

        subject.getCompanyCategoriesWithoutTier(region, companyIndustries);
        expect(spy).toHaveBeenCalledWith(region, companyIndustries);
      });

});
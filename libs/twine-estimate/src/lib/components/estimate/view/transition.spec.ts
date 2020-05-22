import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto, SettingsServiceFacade, SystemwbsesFacade, CostLibrariesFacade, TwinePersistConfigService, AppconfigFacade, CosttypesFacade, EstimatesFacade, EstimateItemsFacade, CostLibraryService, WbsItemsFacade, WbsTypeService, WbsService, CosttypeService, EstimateService, EstimateItemService } from "@hcworkspace/twine-persist";
//import { DataType } from '../field/DataType';
import { EstimateDataSource } from '../spreadsheet/data/EstimateDataSource';
import { EstimateLoader } from "../spreadsheet/services/EstimateLoader";
import { EstimateFieldsLoader } from "../spreadsheet/data/EstimateFieldsLoader";
import { EstimateFieldInfoTemplates } from "../spreadsheet/data/EstimateFieldInfoTemplates";
import { ViewState as ViewStatePreMep } from "../spreadsheet/view/ViewState";
//import { ViewState } from "./ViewState";
import { ViewInfoLoader } from "../spreadsheet/services/ViewInfoLoader";

// import "../pre-mep/spreadsheet/common/extensions/ArrayExtensions";
// import "../pre-mep/spreadsheet/common/extensions/StringExtensions";
// import "../pre-mep/spreadsheet/common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemGroupRow } from '../spreadsheet/data/EstimateItem';
import { Estimate } from "../spreadsheet/data/Estimate";
import { Transition } from "./transition";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { of } from "rxjs";
import { async, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { TranslocoHelper } from '../spreadsheet/data/WbsItem.spec';

export class SettingsHelper {
    static getFacadeStub() {
        return { provide: SettingsServiceFacade, useFactory: () => SettingsHelper.facadeStub };
    }

    static facadeStub = <any>{
        get userAppData$() {
            return of({value: {estimateTakeoffItemsPickWindow: undefined, settings: {}}});
        },
        saveUserAppSettings: () => { },
        getUserSetting: (s:string, k:string) => { return ""; },
        setUserSetting: (s:string, k:string, v:any) => { },
    };
}

describe('transition', () => {
    let estimate: Estimate;
    let transition: Transition;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [RouterTestingModule, TranslocoTestingModule],
            providers: [
                TranslocoHelper.getServiceStub(), SettingsHelper.getFacadeStub()
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
        estimate = new Estimate("", "");  
        //settingsServiceFacade = Inject(SettingsServiceFacade);
        let trans:TranslocoService = TestBed.get(TranslocoService);
        let settings:SettingsServiceFacade = TestBed.get(SettingsServiceFacade);
        let vil = new ViewInfoLoader(trans, settings);
        let el = new EstimateLoader(undefined, undefined, undefined);
        //let eis = new EstimateItemService(undefined, {takeoffURI: ""});
        transition = new Transition(new ViewStatePreMep(vil), el, undefined, trans, vil);
      
    });

    it('should be created', () => {
    
        expect(transition).toBeTruthy();
    });

    it('should get-set-WbsTypes', () => {
        transition.setWbsTypes([]);
        let got = transition.getWbsTypes(estimate);
        expect(got.length).toBe(0);

        transition.setWbsTypes(undefined);
        got = transition.getWbsTypes(estimate);
        expect(got.length).toBe(0);

    });


    it('should get-set-CostTypes', () => {
        transition.setCostTypes([]);
        let got = transition.getCostTypes(estimate);
        expect(got.length).toBe(0);

        transition.setCostTypes(undefined);
        got = transition.getCostTypes(estimate);
        expect(got.length).toBe(0);

    });
    
    it('should get-set-WbsItems', () => {
        transition.setWbsItems([]);
        let got = transition.getWbsItems(estimate);
        expect(got.length).toBe(0);

        transition.setWbsItems(undefined);
        got = transition.getWbsItems(estimate);
        expect(got.length).toBe(0);

    });

    it('should get-set-estimate', () => {
        let trans:TranslocoService;
        let estimate = new Estimate("","");
        transition.estimate = estimate;
        let got = transition.estimate;
        expect(got == estimate).toBeTruthy();


    });
    
    // it('should initialize', () => {
    //     transition.initialize();
    //     transition.getWbsItems();
    //     expect(this.allFields).toBeTruthy();
    // });

});

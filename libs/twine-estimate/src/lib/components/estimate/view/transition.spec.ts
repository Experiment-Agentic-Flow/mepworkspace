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
import { of } from 'rxjs';


describe('transition', () => {
    let estimate: Estimate;
    let transition: Transition;
    //let settingsServiceFacade: SettingsServiceFacade;

    beforeEach(() => {
          
        //settingsServiceFacade = Inject(SettingsServiceFacade);
        let vil = new ViewInfoLoader(settingsServiceFacadeStub);
        let el = new EstimateLoader(undefined, undefined, undefined);
        transition = new Transition(new ViewStatePreMep(vil), el, vil);
    });

    const settingsServiceFacadeStub = <any>{
        get userAppData$() {
          return of({});
        },
        saveUserAppSettings: () => { },
        getUserSetting: (s:string, k:string) => { return ""; },
        setUserSetting: (s:string, k:string, v:any) => { },
    }

    it('should be created', () => {
    
        expect(transition).toBeTruthy();
    });

    it('should get-set-WbsTypes', () => {
        transition.setWbsTypes([]);
        let got = transition.getWbsTypes();
        expect(got.length).toBe(0);

        transition.setWbsTypes(undefined);
        got = transition.getWbsTypes();
        expect(got.length).toBe(0);

    });


    it('should get-set-CostTypes', () => {
        transition.setCostTypes([]);
        let got = transition.getCostTypes();
        expect(got.length).toBe(0);

        transition.setCostTypes(undefined);
        got = transition.getCostTypes();
        expect(got.length).toBe(0);

    });
    
    it('should get-set-WbsItems', () => {
        transition.setWbsItems([]);
        let got = transition.getWbsItems();
        expect(got.length).toBe(0);

        transition.setWbsItems(undefined);
        got = transition.getWbsItems();
        expect(got.length).toBe(0);

    });

    it('should get-set-estimate', () => {
        let estimate = new Estimate("");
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

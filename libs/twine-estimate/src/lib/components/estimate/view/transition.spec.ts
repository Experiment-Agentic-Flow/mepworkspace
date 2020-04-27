import { EstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
//import { DataType } from '../field/DataType';
import { EstimateDataSource } from '../spreadsheet/data/EstimateDataSource';
import { EstimateLoader } from "../spreadsheet/services/EstimateLoader";
import { EstimateFieldsLoader } from "../spreadsheet/data/EstimateFieldsLoader";
import { EstimateFieldInfoTemplates } from "../spreadsheet/data/EstimateFieldInfoTemplates";
import { ViewState as ViewStatePreMep } from "../spreadsheet/view/ViewState";
import { ViewState } from "./ViewState";
import { ViewInfoLoader } from "../spreadsheet/services/ViewInfoLoader";

// import "../pre-mep/spreadsheet/common/extensions/ArrayExtensions";
// import "../pre-mep/spreadsheet/common/extensions/StringExtensions";
// import "../pre-mep/spreadsheet/common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemGroupRow } from '../spreadsheet/data/EstimateItem';
import { Estimate } from "../spreadsheet/data/Estimate";
import { Transition } from "./transition";


describe('transition', () => {
    let estimate: Estimate;
    let transition: Transition;
    beforeEach(() => {
        // let vil = new ViewInfoLoader();
        // let el = new EstimateLoader(undefined, undefined, undefined);
        // transition = new Transition(new ViewState(), new ViewStatePreMep(vil), el, vil);
      
        // // estimate = new Estimate("@test", "test estimate");
        // // EstimateDataSource.buildMockEstimate(estimate);
    });

    it('should be created', () => {
    
        // expect(transition).toBeTruthy();
    });
});

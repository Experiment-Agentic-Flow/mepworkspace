import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemBase, EstimateItemGroupRow } from './EstimateItem';
import { Estimate } from "./Estimate"
import { CostType } from "./CostType"
import { CostItem } from "./CostItem"
import { WbsItem } from "./WbsItem"
import { WbsTypeLike } from "./WbsLike"
import { WbsType } from "./WbsType"
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
import { FieldUtils } from '../field//FieldUtils';
import { DataType } from '../field/DataType';
import { ViewInfo, ViewSortInfo, ViewConditionInfo, GroupMode} from "../view/ViewInfo";

// a place to put some test code
export class TestPlace {

    public testMe() {
        // let expectation = new Expectation(false);
        // let expect = (value: any ) => { return expectation.expect(value);};
        // let breakPoint = 0;

        
        // // put your beforeEach stuff here

        // let estimate = new Estimate("@test", "test estimate");
        // EstimateDataSource.buildMockEstimate(estimate);

        
        // // put you test here

        // let recs2 = estimate.wbsItems.getAll();
        // let wbsItem = recs2[0] as WbsItem;

    }
}


// class Expectation {
//     public actualValue: any;
    
//     constructor(public showAlerts) {

//     }

//     expect(actualValue: any): Expectation {
//         this.actualValue = actualValue;
//         return this;
//     }

//     breakPoint() {
//         let putBreakPointHere = 1
//     }

//     toBe(expectValued: any) {
//         let result = (this.actualValue == expectValued);
//         if (!result)
//             this.showAlerts ? alert("toBe failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeTruthy() {
//         let result = ! !this.actualValue;
//         if (!result)
//             this.showAlerts ? alert("toBeTruthy failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeFalsy() {
//         let result = !this.actualValue;
//         if (!result)
//             this.showAlerts ? alert("toBeFalsy failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeLessThan(expectValued: string | number) {
//         let result = (this.actualValue < expectValued);
//         if (!result)
//             this.showAlerts ? alert("toBeLessThan failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeLessThanOrEqual(expectValued: string | number) {
//         let result = (this.actualValue <= expectValued);
//         if (!result)
//             this.showAlerts ? alert("toBeLessThanOrEqual failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeGreaterThan(expectValued: string | number) {
//         let result = (this.actualValue > expectValued);
//         if (!result)
//             this.showAlerts ? alert("toBeGreaterThan failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeGreaterThanOrEqual(expectValued: string | number) {
//         let result = (this.actualValue >= expectValued);
//         if (!result)
//             this.showAlerts ? alert("toBeGreaterThanOrEqual failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeDefined() {
//         let result = (this.actualValue != undefined);
//         if (!result)
//             this.showAlerts ? alert("toBeDefined failed") : this.breakPoint();
        
//         return result;
//     }

//     toBeUndefined() {
//         let result = (this.actualValue == undefined);
//         if (!result)
//             this.showAlerts ? alert("toBeUndefined failed") : this.breakPoint();
        
//         return result;
//     }

// }

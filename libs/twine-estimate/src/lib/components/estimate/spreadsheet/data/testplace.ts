import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";

import { EstimateItem, EstimateItemBase, EstimateItemGroupRow } from './EstimateItem';
import { Estimate } from "./Estimate"
import { CostType } from "./CostType"
import { CostItem } from "./CostItem"
import { WbsItem } from "./WbsItem"
//import { WbsTypeLike } from "./WbsLike"
//import { WbsType } from "./WbsType"
import { WbsTypeLike as WbsType } from '../data/WbsLike';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec';
import { ConditionCriteria } from '../field/ConditionInfo';
import { ViewState } from '../view/ViewState';
import { FieldPath } from '../field/FieldPath';
import { EstimateDataSource } from './EstimateDataSource';
import { FieldUtils } from '../field/FieldUtils';
import { DataType } from '../field/DataType';
import { ViewInfo, ViewSortInfo, ViewConditionInfo, GroupMode} from "../view/ViewInfo";
import { DefaultTwineViews } from '../view/DefaultTwineViews';
import { FieldInfo } from '../field/FieldInfo';
import { EstimateFieldsLoader } from '../data/EstimateFieldsLoader';
import { EstimateFieldInfoTemplates } from '../data/EstimateFieldInfoTemplates';
import { Transition } from "../../view/transition";
import { EstimateLoader } from "../services/EstimateLoader";

import { ViewInfoLoader } from "../services/ViewInfoLoader";

// a place to put some test code
export class TestPlace {

    static testMe() {
    //     let expectation = new Expectation(false);
    //     let expect = (value: any ) => { return expectation.expect(value);};
    //     let breakPoint = 0;        


    // let defaultTwineViews: DefaultTwineViews;
    // let allFields: FieldInfo[];
    // let keyWbsType: WbsType;
    // let wbsTypes: WbsType[];
    // let costTypes: CostType[];
    // let estimate: Estimate;
    // let laborCostType: CostType;
    // let matCostType: CostType;
    // let equipCostType: CostType;
    // let subsCostType: CostType;
    // let otherCostType: CostType;
    

    //     estimate = new Estimate("@test", "test estimate");
    //     EstimateDataSource.buildMockEstimate(estimate);

    //     wbsTypes = estimate.wbsTypes.getAll();
        
    //     costTypes = estimate.costTypes.getAll();
    //     keyWbsType = estimate.wbsTypes.getAll()[0];
      
    //     allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(EstimateFieldInfoTemplates.templateFieldsEstimateItems, costTypes, wbsTypes);
    
    //     laborCostType = costTypes.firstOrDefault(ct => ct.isLaborCostType);
    //     matCostType = costTypes.firstOrDefault(ct => ct.isMaterialCostType);
    //     equipCostType = costTypes.firstOrDefault(ct => ct.isEquipmentCostType);
    //     subsCostType = costTypes.firstOrDefault(ct => ct.isSubcontractorCostType);
    //     otherCostType = costTypes.firstOrDefault(ct => ct.isOtherCostType);

    //     defaultTwineViews = new DefaultTwineViews(allFields, costTypes, keyWbsType);

    // laborCostType = costTypes.firstOrDefault(ct => ct.isLaborCostType);
    // matCostType = costTypes.firstOrDefault(ct => ct.isMaterialCostType);
    // equipCostType = costTypes.firstOrDefault(ct => ct.isEquipmentCostType);
    // subsCostType = costTypes.firstOrDefault(ct => ct.isSubcontractorCostType);
    // otherCostType = costTypes.firstOrDefault(ct => ct.isOtherCostType);

    //     defaultTwineViews = new DefaultTwineViews(allFields, costTypes, keyWbsType);        
        
    //     let costType = laborCostType;
    //     let columnNames: string[] = [
    //         EstimateItem.composeWbsItemFieldName(keyWbsType, CostItem.nameof("code")),
    //         EstimateItem.nameof("code"),
    //         EstimateItem.nameof("description"),
    //         EstimateItem.nameof("takeoffQuantity"),
    //         EstimateItem.nameof("takeoffUnit"),

    //         EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("conversion")),
    //         EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("quantity")),
    //         EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("rate")),
    //         EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("unitCost")),
    //         EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("total")),
    //     ];
        
    //     let lv = defaultTwineViews.createLaborView();
    
    //     expect(lv).toBeTruthy();

    //     for (let ix = 0; ix < columnNames.length; ++ix) {
    //         let name = columnNames[ix];
    //         let nameInView = lv.columns[ix].fieldName;
    //         expect(nameInView == name).toBeTruthy();
    //     }



//  //  it('should create Other view', () => {
    
//         let view = defaultTwineViews.createOtherView();
    
//         expect(view).toBeTruthy();
   
// //    });

//   //  it('should create mat view', () => {
//         view = defaultTwineViews.createMaterialView();
    
//         expect(view).toBeTruthy();
   
//   //  });

//  //   it('should create equip view', () => {
//         view = defaultTwineViews.createEquipmentView();
    
//         expect(view).toBeTruthy();
   
//   //  });

//   //  it('should create Unit Prices view', () => {
    
//         view = defaultTwineViews.createUnitPricesView();
    
//         expect(view).toBeTruthy();
   
//  //   });
  
//  //   it('should create takeoff  view', () => {

//         view = defaultTwineViews.createTakeoffView();
    
//         expect(view).toBeTruthy();
   
//  //   });
  
//  //   it('should create Incomplete view', () => {
    
//         view = defaultTwineViews.createIncompleteItemsView();
    
//         expect(view).toBeTruthy();
   
//  //   });


//         let recs = estimate.estimateItems.getAll();
//         let item = recs[0];
//         let costItems = item.getCostItemsAsArray();
//         let wbsItems = item.getWbsItemsAsArray();

//         let fieldName = EstimateItem.composeCostItemFieldName(costItems[0], CostItem.nameof("unitCost"));
//         let good = fieldName.startsWith(EstimateItem.nameof("costItemsByCode")) && fieldName.endsWith(CostItem.nameof("unitCost"));
//         expect(good).toBeTruthy();
        
//         fieldName = EstimateItem.composeWbsItemFieldName(wbsItems[0], WbsItem.nameof("code"));
//         good = fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode")) && fieldName.endsWith(WbsItem.nameof("code"));
//         expect(good).toBeTruthy();
    
//         fieldName = EstimateItem.composeCostItemFieldName(undefined, CostItem.nameof("unitCost"));

//         //expect(fieldName).toBeFalsy();
        
//         //fieldName = EstimateItem.composeWbsItemFieldName(undefined, WbsItem.nameof("code"));

//         //expect(fieldName).toBeFalsy();        

//         if (true) {
//             let transition: Transition;
//             let vil = new ViewInfoLoader();
//             let el = new EstimateLoader(undefined, undefined, undefined);
//             transition = new Transition(undefined, undefined, el, vil);
      
 

//             //it('should be created', () => {
    
//             expect(transition).toBeTruthy();
//             //});

//             //it('should get-set-WbsTypes', () => {
//             transition.setWbsTypes([]);
//             let got1 = transition.getWbsTypes();
//             expect(got1.length).toBe(0);

//             transition.setWbsTypes(undefined);
//             got1 = transition.getWbsTypes();
//             expect(got1.length).toBe(0);

//             // });


//             //it('should get-set-CostTypes', () => {
//             transition.setCostTypes([]);
//             let got2 = transition.getCostTypes();
//             expect(got2.length).toBe(0);

//             transition.setCostTypes(undefined);
//             got2 = transition.getCostTypes();
//             expect(got2.length).toBe(0);

//             // });
    
//             // it('should get-set-WbsItems', () => {
//             transition.setWbsItems([]);
//             let got3 = transition.getWbsItems();
//             expect(got3.length).toBe(0);

//             transition.setWbsItems(undefined);
//             got3 = transition.getWbsItems();
//             expect(got3.length).toBe(0);

//             // });

//             //it('should get-set-estimate', () => {
//             let estimate = new Estimate("");
//             transition.estimate = estimate;
//             let got = transition.estimate;
//             expect(got == estimate).toBeTruthy();


//             // });
    
//             // it('should initialize', () => {
//             //transition.getWbsItems();
//             //expect(this.allFields).toBeTruthy();
//             //  });

//         }
        
        // if (true) {


        //     //describe('ViewInfo', () => {
        //     let viewInfo: ViewInfo;
        //     let vs1 = new ViewSortInfo("@", "test", "Test", DataType.Number);
        //     let vs2 = new ViewSortInfo("@", "test2", "Test2", DataType.Number);
        //     let vc1 = new ViewConditionInfo("@", "test", "Test", DataType.Number);
        //     let vc2 = new ViewConditionInfo("@", "test2", "Test2", DataType.Number);

        //     viewInfo = new ViewInfo("test", "test", "test", undefined, [], [vs1, vs2], [vc1, vc2]);

        //     let dto: any = viewInfo.toDto();
        //     let viewInfoFrom = new ViewInfo();
        
        //     viewInfoFrom.fromDto(dto);

        //     expect(dto.name).toBe(viewInfoFrom.name);
        //     expect(dto.type).toBe(viewInfoFrom.type);
        //     expect(dto.readOnly).toBe(viewInfoFrom.readOnly);
        // }
        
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

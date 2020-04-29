// import { ViewState } from "../view/ViewState";
// import { Estimate } from "../data/Estimate";
// import { EstimateItem , EstimateItemGroupRow} from "../data/EstimateItem";
// import { EstimateDataSource } from "../data/EstimateDataSource";
// import { EstimateViewManager } from "../data/EstimateViewManager";
// import { EstimateLoader } from "../services/EstimateLoader";


// export class MockEstimate {

//   static loadMockEstimate(estimate: Estimate, viewState: ViewState, estimateLoader: EstimateLoader) {
//       //let estimate = viewState.viewRecParent as Estimate;
//       let estimateViewManager: EstimateViewManager;

//     if (estimate == undefined) {
//         estimate = new Estimate("1", "Mock Estimate");
//         //viewState.viewRecParent = estimate;
//     }

//     EstimateDataSource.buildMockEstimate(estimate);
//     estimateViewManager = new EstimateViewManager(estimateLoader.updateToEstimate);

//     estimateViewManager.fieldValueCopier = EstimateItem.copyFieldValueFromTo;
//     estimateViewManager.fieldValueSetter = EstimateItem.setFieldValueTo;
//     estimateViewManager.fieldChangeCheckerRequiresRetotal = EstimateItem.fieldChangeRequiresRecalc;
//     estimateViewManager.fieldChangeRecalcer = EstimateItem.recalcOnFieldChange;
//     estimateViewManager.viewRecTypeId = EstimateItem.typeId;
//     estimateViewManager.viewGroupRecFactory = EstimateItemGroupRow.factory;

//     viewState.viewRecManager = estimateViewManager;
      
//     viewState.viewTableRowsChanged().then((rows) => {
//             // do something with the row if you want :)
//     });
//   }
// }

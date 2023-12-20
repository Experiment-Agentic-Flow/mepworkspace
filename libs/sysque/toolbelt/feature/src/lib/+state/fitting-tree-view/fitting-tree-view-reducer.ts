import { createReducer, on } from "@ngrx/store";
import { FittingTreeView } from "../../models/fitting-tree-view-vm";
import { GetResultInformationFromTreeViewFolderSuccess, UpdateTreeViewNodeOnExpansionChangedSuccess } from "./fitting-tree-view-actions";

export const FittingTreeViewKey = "FittingTreeView";

export interface FittingTreeViewState {
  treeViewItems: any;
  updatedTreeViewItem: FittingTreeView;

}

export const initialFittingTreeViewState: FittingTreeViewState = {
  treeViewItems: [],
  updatedTreeViewItem: new FittingTreeView(),
}
   

export const FittingTreeViewReducer = createReducer(
  initialFittingTreeViewState,


  on(UpdateTreeViewNodeOnExpansionChangedSuccess, (state, action) => ({
    ...state,
    updatedTreeViewItem: action.updatedTreeViewItem,
  })),

  on(GetResultInformationFromTreeViewFolderSuccess, (state, action) => ({
    ...state,
    treeViewResultInformation: action.resultInformation,
  }))

);





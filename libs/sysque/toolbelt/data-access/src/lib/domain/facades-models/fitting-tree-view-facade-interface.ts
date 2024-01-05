import { InjectionToken } from "@angular/core";
import { FittingTreeView } from "@hcworkspace/sysque/toolbelt/feature";
import { Observable } from "rxjs";

export interface IFittingTreeViewFacade{
  GetResultInformationFromTreeViewFolder(validItems: FittingTreeView[]): unknown;
  updateTreeViewNodeOnExpansionChanged(itemData: any): Observable<any>  ;
  getTreeViewItems(): Observable<any>;
  updateSelectorForResult(): void;

}

export const FITTING_TREE_VIEW_FACADE_TOKEN = new InjectionToken<IFittingTreeViewFacade>('FITTING_TREE_VIEW_FACADE_TOKEN');
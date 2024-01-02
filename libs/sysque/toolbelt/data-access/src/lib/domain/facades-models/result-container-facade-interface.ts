import { InjectionToken } from "@angular/core";
import { ResultInformation } from "@hcworkspace/sysque/toolbelt/feature";
import { CurateSearchVm } from "libs/sysque/toolbelt/feature/src/lib/models/curate-search-vm";
import { BehaviorSubject, Observable } from "rxjs";

export interface IResultContainerFacade{
  result$: Observable<ResultInformation[]>;
  notifySelectorChange$: BehaviorSubject<string>
  selectTreeVewResult(): Observable<ResultInformation[]>;
  getNext(lastCurateSearchVm: CurateSearchVm, count:number): any;
  selectLastCurateSearchQuery(): Observable<CurateSearchVm>;
  selectCurateSearchResult(): Observable<ResultInformation[]>;
  selectCurateSearchResultLength(): Observable<string>;
 // getSelectorForResult(): string;

}

export const RESULT_CONTAINER_FACADE_TOKEN = new InjectionToken<IResultContainerFacade>('RESULT_CONTAINER_FACADE_TOKEN ');
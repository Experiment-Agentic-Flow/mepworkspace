import { Injectable } from "@angular/core";
import { FittingDataFilter } from "../../../item/models/fittingDataFilter.model";
import { Observable } from "rxjs";
import { SearchResultsViewModel } from "../../models/searchView-model";

@Injectable()
export abstract class ContentDataServiceBase {
  abstract getContentData(searchTerm: FittingDataFilter) : Observable<SearchResultsViewModel[]>;
  // tslint:disable-next-line:member-ordering
  onItemToSearch: Observable<string>;
}

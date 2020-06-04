import { Observable } from "rxjs";
import { GridColumn } from "./grid-column";
import { SearchResultsViewModel } from "libs/shared/content-providers/src/lib/models/search-view.model";

export interface ContentSearchResults {
  gridColumns$: Observable<GridColumn[]>;
  searchResults$: Observable<SearchResultsViewModel[]>;
}

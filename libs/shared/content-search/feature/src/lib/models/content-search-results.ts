import { Observable } from "rxjs";
import { GridColumn } from "libs/shared/content-providers/src/lib/models/grid-column.model";
import { SearchResultsViewModel } from "libs/shared/content-providers/src/lib/models/search-view.model";

export interface ContentSearchResults {
  gridColumns$: Observable<GridColumn[]>;
  searchResults$: Observable<SearchResultsViewModel[]>;
}

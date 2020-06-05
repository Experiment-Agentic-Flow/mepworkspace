import { ResultsComponentParams } from "../default-components/search-results/results-component-params";
import { Observable } from "rxjs";
import { SearchResultsViewModel } from "libs/shared/content-providers/src/lib/models/search-view.model";

export interface ISearchResultsPanelComponent {
  config: ResultsComponentParams
  searchResults$: Observable<SearchResultsViewModel[]>;
}

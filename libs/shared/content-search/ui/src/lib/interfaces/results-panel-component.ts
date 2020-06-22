import { ResultsComponentConfig } from "./results-component-config";
import { Observable } from "rxjs";

export interface ISearchResultsPanelComponent {
  config: ResultsComponentConfig
  searchResults$: Observable<any[]>;
}

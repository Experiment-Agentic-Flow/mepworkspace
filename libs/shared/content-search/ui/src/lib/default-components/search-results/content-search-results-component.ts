import { EventEmitter } from "@angular/core";
import { ResultsComponentParams } from "./results-component-params";

export interface ContentSearchResultsComponent {
  init?(params: ResultsComponentParams)
}
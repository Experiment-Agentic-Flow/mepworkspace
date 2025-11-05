import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

export interface ResultsComponentConfig {
  gridOptions?: MEPGridOptions;
  /**
   * Title text that will appear in the results panel before a search has taken place. This will revert to the default title if not set.
   **/
  beginYourSearchTextTitle?: string;
  /**
   * Message text that will appear in the results panel before a search has taken place. This will revert to the default message if not set.
   **/
  beginYourSearchTextMessage?: string;
  // Path of image that will appear in the results panel when user has not started any searching actions
  beginYourSearchImagePath?: string;

  // Showing the nothingToSearchForImage is an optional feature of a search
  enableNothingToSearchForImage?: boolean;
  // Title text that will appear in the results panel when circumstances lead to nothing to search for
  nothingToSearchForTextTitle?: string;
  // Message text that will appear in the results panel when circumstances lead to nothing to search for
  nothingToSearchForTextMessage?: string;
  // Path of image that will appear in the results panel when circumstances lead to nothing to search for
  nothingToSearchForImagePath?: string;

  // Showing the selectedItemHasNoResultsImage is an optional feature of a search
  enableSelectedItemHasNoResultsImage?: boolean;
  // Title text that will appear in the results panel when the selected left panel item has no results
  selectedItemHasNoResultsTextTitle?: string;
  // Message text that will appear in the results panel when the selected left panel item has no results
  selectedItemHasNoResultsTextMessage?: string;
  // Path of image that will appear in the results panel when the selected left panel item has no results
  selectedItemHasNoResultsImagePath?: string;
  // Details Options
  detailsOptions?: MEPGridOptions;
}

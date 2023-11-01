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
}

import { TextInputLogic, SearchProvider, SuggestionSelection } from '@hcworkspace/ecui/ui-common';

export interface AutoCompleteCustomEditor {
  getTextLogic: (fieldName: string) => TextInputLogic;
  getSearchProvider: (fieldName: string) => SearchProvider;
  getPlaceholder: (fieldName: string) => string;
  getDisabled: (fieldName: string) => boolean;
  getShowingDropdown: (fieldName: string) => boolean;
  getSelectedIndex: (dataItem: object, fieldName: string) => number;

  getInitialValue: (item: { id: string }, fieldName: string) => string | number | undefined;
  setInitialValue: (item: { id: string }, fieldName: string) => void;

  onAutoCompleteSelected: (selected: SuggestionSelection, item: { id: string }, fieldName: string) => void;
  onAutoCompleteEntered: (item: { id: string }, fieldName: string) => void;

  reloadSuggestions(dataItem: object, fieldName: string);
}

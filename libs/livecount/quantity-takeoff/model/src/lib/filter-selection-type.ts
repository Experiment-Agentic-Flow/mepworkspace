import { ModelPropertiesFilterType } from "./model-properties-filter-type";

export interface FilterSelectionEvent {
  type: 'models' | 'propertySets';
  items: ModelPropertiesFilterType[];
}
import { PropertyValueMappingGrid } from "./property-value-mapping-grid.model";

export interface PropertyValueMappingAccordion {
  id: number;
  propertyName: string;
  suggestedMapValue: string;
  userInputValue: string;
  mappedStatus: boolean;
  propertyValueGridData: PropertyValueMappingGrid [];
}

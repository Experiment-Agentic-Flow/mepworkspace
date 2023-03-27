import { PropertyValueMappingGrid } from "./property-value-mapping-grid.model";

export interface PropertyValueMappingAccordion {
  id: number;
  attributeName: string;
  suggestedMapValue: string;
  userInputValue: string;
  mappedStatus: boolean;
  propertyValueGridData: PropertyValueMappingGrid [];
}

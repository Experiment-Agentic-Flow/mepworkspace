import { SpecificationPropertyValueMappingGrid } from "./specification-property-value-mapping-grid.model";

export interface SpecificationPropertyValueMappingAccordion {
  id: number;
  propertyName: string;
  suggestedMapValue: string;
  userInputValue: string;
  mappedStatus: boolean;
  specificationPropertyValueGridData: SpecificationPropertyValueMappingGrid [];
}

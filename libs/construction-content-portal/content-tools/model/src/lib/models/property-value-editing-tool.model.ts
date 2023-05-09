import { PropertyValueEditingToolDetail } from "./property-value-editing-tool-detail.model";

export class PropertyValueEditingTool {
  id: number;
  propertyValue: string;
  detailsHeader: string;
  productDetails: PropertyValueEditingToolDetail[];
}
import { PropertyHeaderEditingToolDetail } from "./property-header-editing-tool-detail.model";

export class PropertyHeaderEditingTool {
  id: number;
  propertyHeader: string;
  productDetails: PropertyHeaderEditingToolDetail[];
}
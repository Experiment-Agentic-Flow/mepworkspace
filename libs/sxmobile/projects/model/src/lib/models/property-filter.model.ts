import { Property } from "./property.enum";

export interface PropertyFilter {
  property: Property;
  values: string[];
}

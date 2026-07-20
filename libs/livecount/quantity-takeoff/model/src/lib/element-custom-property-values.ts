/**
 * Represents custom property values associated with a specific takeoff element
 * as stored in the PSet service.
 */
export interface ElementCustomPropertyValues {
  /** The element ID extracted from the PSet link (frn:object:<id> → id) */
  elementId: string;
  /** Map of custom property ID → value */
  propertyValues: Record<string, string | number>;
}

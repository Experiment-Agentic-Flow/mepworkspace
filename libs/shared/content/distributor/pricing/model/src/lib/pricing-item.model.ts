import { IdentifierSource } from './identifier-source-enum';

export interface PricingItem {
  budget: number;
  identifier: string;
  itemDescription: string;
  quantity: number;
  size: string;
  source: IdentifierSource;
  uom: number;
  /* Added new property not to affect existing pricing workflow. 
      For hcui pricing item associated with multiple instance ids.
      Marked as obsolete in future we can use ComponentInstanceIds for common approach. */
  /**
   * @deprecated Use ComponentInstanceIds instead.
   */
  componentInstanceId?: string;
  componentInstanceIds?: Array<string>;
}

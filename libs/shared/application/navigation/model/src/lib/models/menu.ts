export interface Menu {
  id: string;

  text: string;
  link: string;
  icon: string;
  items: Menu[];
  isSeparator?: boolean;

  /**
   * Represents the value for a `data-product-id` HTML attribute.
   * This can be used by product teams to track usage of this button with tools like Gainsight.
   */
  dataProductId: string;
}

export interface Link {
  name: string;
  template: string;

  /**
   * Represents the value for a `data-product-id` HTML attribute.
   * This can be used by product teams to track usage of this button with tools like Gainsight.
   */
  dataProductId: string;
}

export interface SettingsSection {
  name: string;
  links: Link[];
}

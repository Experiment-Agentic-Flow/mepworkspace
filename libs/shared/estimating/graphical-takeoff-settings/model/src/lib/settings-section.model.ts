export interface Link {
  name: string;
  template: string;
  dataProductAttribute?: string;
}

export interface SettingsSection {
  name: string;
  links: Link[];
}

export interface Menu {
  id: string;
  text: string;
  link: string;
  icon: string;
  items: Menu[];
  isSeparator?: boolean;
  dataProductAttribute?: string;
}

export interface ColumnPickerItem {
  key: string;
  text: string;
  isSelected: boolean;
  parentKey?: string;
  expanded: boolean;
  children: ColumnPickerItem[];
}

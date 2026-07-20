export interface ColumnPickerItem {
  key: string;
  text: string;
  isSelected: boolean;
  isIndeterminate: boolean;
  parentKey?: string;
  expanded: boolean;
  children: ColumnPickerItem[];
  disabled?: boolean;
}

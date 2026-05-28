export class TableGetRowInfo {
  getFieldValue: (dataItem: object, fieldName: string) => any;
  getToggleInfo: (dataItem: object) => { hideToggle: boolean; disableToggle: boolean; toggleIsOn: boolean; };
  getDragDropInfo: (dataItem: object) => { isRowToDrag: boolean };
  getDisplayInfo: (dataItem: object) => { bkgdColor: string };
  getIconInfo: (dataItem: object) => { iconName: string; iconColor: string; };
}

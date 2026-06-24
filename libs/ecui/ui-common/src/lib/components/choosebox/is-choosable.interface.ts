export interface IsChoosable {
  (item: object, fieldName: string): { isChoosableColumn: boolean, canOpenChooser: boolean; isReadOnly: boolean };
}

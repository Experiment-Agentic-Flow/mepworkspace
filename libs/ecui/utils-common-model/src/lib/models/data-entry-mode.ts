export enum DataEntryMode {
  None = 0,
  TextInput = 1,
  AutoComplete = 2,
  ComboBox = 3,
  CheckboxComboBox = 4,
  UnitAutoComplete = 5,
  // It's estimate specific, needs revisit when refactoring spreadsheet component for CL
  WbsItemComboBox = 6,
  CustomCheckBox = 7,
  Button = 8,
  DateTimePicker = 9,
}

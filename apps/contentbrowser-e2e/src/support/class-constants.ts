/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

//Regex class names used for assertions
export class ClassNames {
  static readonly dropDownActiveClass = new RegExp('dx-dropdowneditor-active');
  static readonly enabledClass = new RegExp('dx-state-enabled');
  static readonly disabledClass = new RegExp('dx-state-disabled');
  static readonly disabledNavbarClass = new RegExp('disabled');
  static readonly emptyFilter = new RegExp('dx-texteditor-empty');
  static readonly redMargins = new RegExp('red-margins');
}
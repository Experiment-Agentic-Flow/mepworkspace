/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

//Regex class names used for assertions
export class ClassNames {
  static readonly disabledClass = new RegExp('dx-state-disabled');
  static readonly focusedClass = new RegExp('dx-state-focused');
  static readonly invisibleClass = new RegExp('dx-state-invisible');
  static readonly redMarginsClass = new RegExp('red-margins');
  static readonly redBorderClass = new RegExp('border-red');
  static readonly emptyListClass = new RegExp('dx-empty-collection');
  static readonly softSelectionClass = new RegExp('soft-selection');

}
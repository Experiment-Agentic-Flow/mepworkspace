/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class AptrinsicConstants {
  static openedViaCatalogButton = 'Opened via catalog button';
  static openedViaComponentGroupButton = 'Opened via component group button';
  static openedViaSpecificCategoryButton = 'Opened via specific category button';
  static openedViaEditButton = 'Opened via edit button';

  static selectOptionInTreeView = (option: string) => `Selected ${option} in tree view`;
  static selectOptionInImageView = (option: string) => `Selected ${option} in image view`;
  static option = 'option';

  static backByBreadcrumbs = 'Back by breadcrumbs';

  static selectFilter = (option: string) => `Selected ${option} filter`;
  static deselectFilter = (option: string) => `Deselected ${option} filter`;
  static filterType = 'Filter type';
  static selectedFilterValues = 'Selected values';
  static resetFilters = 'Reset filters';

  static noGeometryItemSelected = 'Selected an article without geometry';

  static switchToImageOr3D = (option: string) => `Switched to ${option}`;

  static ClosedByCloseButton = "Closed by 'Close' button";
  static ClosedByXButton = 'Closed by X button';
  static ClosedByPlaceButton = "Closed by 'Place' button";
}

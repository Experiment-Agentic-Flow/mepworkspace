/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AptrinsicService {
  public static readonly tagChangeFitting = 'Filters - Change Fitting';
  public static readonly tagNewFitting = 'New Fitting Selected';

  public static readonly tagPlaceButtonName = 'place';
  public static readonly tagEditButtonName = 'Edit';
  public static readonly tagPlaceButton = 'Place used';
  public static readonly tagEditButton = 'Edit used';
  public static readonly tagCancelButton = 'Cancel used';
  public static readonly tagSelectedItem = 'Product selector path';
  public static readonly tagCategory = 'Category';
  public static readonly tagDiameter1 = 'Diameter 1';
  public static readonly tagDiameter2 = 'Diameter 2';
  public static readonly tagManufacturer = 'Manufacturer';
  public static readonly tagId = 'Product Id';
  public static readonly tagErrorEvent = 'Error handling';
  public static readonly tagType = 'Type';
  public static readonly tagInfo = 'Information';
  public static readonly tagError = 'error';
  public static readonly tagWarning = 'warning';
  public static readonly tagError404 = '404';
  public static readonly tagScrollBarUsed = 'Scroll bar used';
  public static readonly tagPageNumber = 'Page No.';
  public static readonly tagSelectedElementIndex = 'Selected item index';

  readonly aptrinsic = 'aptrinsic';

  /**
   * Creates an instance of aptrinsic service.
   */
  constructor() {}

  /**
   * Aptrinsics track
   * @param event event to record
   * @param parameters value to record
   */
  aptrinsicTrack(event, parameters) {
    window[this.aptrinsic]('track', event, parameters);
  }
}

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AptrinsicService {
  public static readonly selectGenericManufacturer = 'Generic item selected';
  public static readonly selectManufacturer = 'Manufacturer selected';
  public static readonly newManufacturer = 'New Manufacturer Selected';
  public static readonly genericManufacturer = 'Generic';
  public static readonly changeFitting = 'Change fitting';
  public static readonly newFitting = 'New Fitting Selected';
  public static readonly selectedElement = 'Element Selector path';
  public static readonly selectedManufacturer = 'Manufacturer';
  public static readonly selectedProductLine = 'Product line';
  public static readonly placeButton = 'Place used';
  public static readonly editButton = 'Edit used';
  public static readonly cancelButton = 'Cancel used';

  ChangeFitting: string;
  NewFitting: string;
  OldFitting: string;

  readonly tagChangeFitting = 'Filters - Change Fitting';
  readonly tagNewFitting = 'New Fitting Selected';

  readonly aptrinsic = 'aptrinsic';

  /**
   * Creates an instance of aptrinsic service.
   */
  constructor() {
    this.ChangeFitting = this.tagChangeFitting;
    this.NewFitting = this.tagNewFitting;
  }

  /**
   * Aptrinsics track
   * @param event event to record
   * @param parameters value to record
   */
  aptrinsicTrack(event, parameters) {
    window[this.aptrinsic]('track', event, parameters);
  }
}

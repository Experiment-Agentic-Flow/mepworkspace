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

  readonly aptrinsic = 'aptrinsic';

  /**
   * Aptrinsics track
   * @param event event to record
   * @param parameters value to record
   */
  aptrinsicTrack(event, parameters) {
    window[this.aptrinsic]('track', event, parameters);
  }
}

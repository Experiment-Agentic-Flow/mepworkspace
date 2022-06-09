/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AptrinsicService {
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
    const aptrinsic = 'aptrinsic';
    if (window[aptrinsic]) {
      window[aptrinsic]('track', event, parameters);
    }
  }
}

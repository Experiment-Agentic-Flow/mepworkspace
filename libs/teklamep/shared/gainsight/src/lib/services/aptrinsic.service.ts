/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AptrinsicService {
  trackFunction = undefined;
  private readonly aptrinsic = 'aptrinsic';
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
    if (window[this.aptrinsic]) {
      window[this.aptrinsic]('track', event, parameters);
    }
  }

  /**
   * Activates and deactivates tracking
   * @param trackStatus
   * @returns
   */
  shouldTrackData(trackStatus: boolean) {
    if (trackStatus) {
      if(this.trackFunction){
        window[this.aptrinsic] = this.trackFunction;
      }
      return;
    }
    this.trackFunction = this.trackFunction ?? window[this.aptrinsic];
    window[this.aptrinsic] = () => {};
  }
}

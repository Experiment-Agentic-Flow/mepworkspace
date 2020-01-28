/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class AptrinsicService {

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

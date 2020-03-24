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

    public static readonly tagPlaceButtonName = 'Place';
    public static readonly tagEditButtonName = 'Edit';
    public static readonly tagPlaceButton = 'Place used';
    public static readonly tagEditButton = 'Edit used';
    public static readonly tagCancelButton = 'Cancel used';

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

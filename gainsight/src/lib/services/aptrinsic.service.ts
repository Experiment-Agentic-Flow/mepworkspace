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
    PlaceButtonName: string;
    PlaceButton: string;
    EditButton: string;
    CancelButton: string;

    readonly tagChangeFitting = 'Filters - Change Fitting';
    readonly tagNewFitting = 'New Fitting Selected';
    readonly tagPlaceButtonName = 'Place';
    readonly tagPlaceButton = 'Place used';
    readonly tagEditButton = 'Edit used';
    readonly tagCancelButton = 'Cancel used';

    readonly aptrinsic = 'aptrinsic';

    /**
     * Creates an instance of aptrinsic service.
     */
    constructor() {
        this.ChangeFitting = this.tagChangeFitting;
        this.NewFitting = this.tagNewFitting;
        this.PlaceButtonName = this.tagPlaceButtonName;
        this.PlaceButton = this.tagPlaceButton;
        this.EditButton = this.tagEditButton;
        this.CancelButton = this.tagCancelButton;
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

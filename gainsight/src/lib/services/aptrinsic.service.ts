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

    constructor() {
        this.ChangeFitting = this.tagChangeFitting;
        this.NewFitting = this.tagNewFitting;
    }

    aptrinsicTrack(event, parameters) {
        // tslint:disable-next-line: no-string-literal
        window['aptrinsic']('track', event, parameters);
    }

}

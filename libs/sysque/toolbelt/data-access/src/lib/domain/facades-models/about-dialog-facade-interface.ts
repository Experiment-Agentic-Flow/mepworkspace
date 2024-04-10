/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';

export interface IAboutDialogFacade {
    showWindow(): void;
    closeWindow(): any;
    getUserData(nameOfRequest: string): any;
}

export const ABOUT_DIALOG_FACADE_TOKEN = new InjectionToken<IAboutDialogFacade>('ABOUT_DIALOG_FACADE_TOKEN');
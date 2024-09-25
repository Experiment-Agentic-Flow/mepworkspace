/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';

export interface IAboutDialogFacade {
  closeWindow(): any;
  getUserData(nameOfRequest: string): any;
  openUrl(url: string): void
}

export const ABOUT_DIALOG_FACADE_TOKEN = new InjectionToken<IAboutDialogFacade>('ABOUT_DIALOG_FACADE_TOKEN');

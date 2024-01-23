/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export interface ICategoryScopeFacade {
    getLocalStorageUpdate(): BehaviorSubject<string>;
    menuItemsUpdate(item: any, defaultCategory: string): any;
}

export const CATEGORY_SCOPE_FACADE_TOKEN = new InjectionToken<ICategoryScopeFacade>('CATEGORY_SCOPE_FACADE_TOKEN');
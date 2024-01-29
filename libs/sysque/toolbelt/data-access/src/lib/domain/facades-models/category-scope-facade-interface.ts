/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { Item } from "../item";

export interface ICategoryScopeFacade {
    getLocalStorageUpdate(): BehaviorSubject<string>;
    menuItemsUpdate(item: Item, defaultCategory: string): any;
    downloadFitting(item: Item): void;
}

export const CATEGORY_SCOPE_FACADE_TOKEN = new InjectionToken<ICategoryScopeFacade>('CATEGORY_SCOPE_FACADE_TOKEN');
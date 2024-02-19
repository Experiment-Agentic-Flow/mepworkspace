/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { Item } from "../item";
import { TooltipItem } from "../tooltip-item";

export interface ICategoryScopeFacade {
    getLocalStorageUpdate(): BehaviorSubject<string>;
    menuItemsUpdate(item: Item, defaultCategory: string, windowName: string): any;
    downloadFitting(itemId: string): boolean;
    getFittings(systemName: string, categoryName: string): Item[];
    getTooltipItemInfo(fittingItem: Item): TooltipItem[];
}

export const CATEGORY_SCOPE_FACADE_TOKEN = new InjectionToken<ICategoryScopeFacade>('CATEGORY_SCOPE_FACADE_TOKEN');
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import { Item } from "../item";
import { TooltipItem } from "../tooltip-item";
import { MenuItemsFittingsConfig } from "../../../../../feature/src/lib/models/menu-items-fittings-config";
import { FittingDefaultReturnCodes } from "libs/sysque/toolbelt/feature/src/lib/models/fitting-default-return-codes";
import { FittingEnableDisableReturnCodes } from "libs/sysque/toolbelt/feature/src/lib/models/fitting-enable-disable-return-codes";
import { DeleteFittingReturnCode } from "libs/sysque/toolbelt/feature/src/lib/models/delete-fitting-return-code";

export interface ICategoryScopeFacade {
    getLocalStorageUpdate(): BehaviorSubject<string>;
    menuItemsUpdate(item: Item, defaultCategory: string, windowName: string): any;
    downloadFitting(itemId: string): boolean;
    getFittings(systemName: string, categoryName: string): Item[];
    getTooltipItemInfo(fittingItem: Item): TooltipItem[];
    setRemoveDefaultFitting(itemName: string, menuItemFitting: MenuItemsFittingsConfig, isDefault: boolean): FittingDefaultReturnCodes;
    getLocalStorageUpdateForManageDest(): void;
    enableDisableFitting(menuItemFitting: MenuItemsFittingsConfig, itemName: string): FittingEnableDisableReturnCodes;
    updateLocalStorage(key:string,value:any): void;
    getLocalStorageUpdateForCopiedItems(): string[];
    deleteFitting(menuItemFitting: MenuItemsFittingsConfig, itemName: string): DeleteFittingReturnCode;
}

export const CATEGORY_SCOPE_FACADE_TOKEN = new InjectionToken<ICategoryScopeFacade>('CATEGORY_SCOPE_FACADE_TOKEN');
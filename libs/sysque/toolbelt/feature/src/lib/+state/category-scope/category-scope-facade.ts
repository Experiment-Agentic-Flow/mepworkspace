/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ICategoryScopeFacade } from "../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { BehaviorSubject } from "rxjs";
import { RightClickMenuUpdater } from "../../../../../utils/src/lib/common-helper/right-click-menu-updater";
import { TooltipItemInfo } from "../../../../../utils/src/lib/common-helper//tooltip-item-info";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { TooltipItem } from "libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item";
import { GlobalConstants } from "../../constants/global-constants";
import { MenuItemsFittingsConfig } from "../../models/menu-items-fittings-config";
import { FittingDefaultReturnCodes } from "../../models/fitting-default-return-codes";
import { FittingEnableDisableReturnCodes } from "../../models/fitting-enable-disable-return-codes";
import { DeleteFittingReturnCode } from "../../models/delete-fitting-return-code";

@Injectable({
    providedIn: 'root'
})
export class CategoryScopeFacade implements ICategoryScopeFacade {
    constructor(private localStorageService: LocalStorageService, private backendService: BackendService) { }

    getLocalStorageUpdate(): BehaviorSubject<string> {
        return this.localStorageService.localStorageUpdate$;
    }
    
    updateLocalStorage(key:string,value:any): void {
         this.localStorageService.updateStorage(key, value);
    }

    menuItemsUpdate(item: Item, defaultCategory: string, windowName: string): any{
        return new RightClickMenuUpdater().menuItemsUpdate(item, defaultCategory, windowName);
    }

    downloadFitting(itemId: string): boolean {
        return this.backendService.downloadFitting(itemId);
    }

    getFittings(systemName: string, categoryName: string): Item[] {
        return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
    }

    getTooltipItemInfo(fittingItem: Item): TooltipItem[]{
        return new TooltipItemInfo().getTooltipItemInfo(fittingItem);
    }

    setRemoveDefaultFitting(itemName: string, menuItemFitting: MenuItemsFittingsConfig, isDefault: boolean): FittingDefaultReturnCodes{
        return this.backendService.setRemoveDefaultFitting(itemName, menuItemFitting, isDefault);
    }

    getLocalStorageUpdateForManageDest(): void {
        this.localStorageService.localStorageUpdate$.next(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE);
    }

    enableDisableFitting(menuItemFitting: MenuItemsFittingsConfig, itemName: string): FittingEnableDisableReturnCodes{
        return this.backendService.enableDisableFitting(menuItemFitting, itemName);
    }

    getLocalStorageUpdateForCopiedItems(): string[] {
       return this.localStorageService.getStorage(GlobalConstants.CopiedItems);
    }

    deleteFitting(menuItemFitting: MenuItemsFittingsConfig, itemName: string): DeleteFittingReturnCode{
        return this.backendService.deleteFitting(menuItemFitting, itemName);
    }
}
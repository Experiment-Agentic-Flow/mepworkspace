/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ICategoryScopeFacade } from "../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { BehaviorSubject } from "rxjs";
import { RightClickMenuUpdater } from "./right-click-menu-updater";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

@Injectable({
    providedIn: 'root'
})
export class CategoryScopeFacade implements ICategoryScopeFacade {
    menuUpdater = new RightClickMenuUpdater();
    constructor(private localStorageService: LocalStorageService) { }

    getLocalStorageUpdate(): BehaviorSubject<string> {
        return this.localStorageService.localStorageUpdate$;
    }

    menuItemsUpdate(item: Item, defaultCategory: string): any{
        return this.menuUpdater.menuItemsUpdate(item, defaultCategory);
    }
}
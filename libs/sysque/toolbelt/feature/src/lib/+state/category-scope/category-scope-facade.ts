/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ICategoryScopeFacade } from "../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { BehaviorSubject } from "rxjs";
import { MenuUpdater } from "./menu-updater";

@Injectable({
    providedIn: 'root'
})
export class CategoryScopeFacade implements ICategoryScopeFacade {
    menuUpdater = new MenuUpdater();
    constructor(private localStorageService: LocalStorageService) { }

    getLocalStorageUpdate(): BehaviorSubject<string> {
        return this.localStorageService.localStorageUpdate$;
    }

    menuItemsUpdate(item, defaultCategory): any{
        return this.menuUpdater.menuItemsUpdate(item, defaultCategory);
    }
}
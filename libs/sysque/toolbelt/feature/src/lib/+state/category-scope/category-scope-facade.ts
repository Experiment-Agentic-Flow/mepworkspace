/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ICategoryScopeFacade } from "../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { Behavior } from "popper.js";
import { BehaviorSubject } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class CategoryScopeFacade implements ICategoryScopeFacade {
    constructor(private localStorageService: LocalStorageService) { }

    getLocalStorageUpdate(): BehaviorSubject<string> {
        return this.localStorageService.localStorageUpdate$;
    }
}
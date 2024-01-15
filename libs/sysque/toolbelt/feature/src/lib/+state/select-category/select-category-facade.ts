/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ISelectCategoryFacade } from "../../../../../data-access/src/lib/domain/facades-models/select-category-facade-interface";
import { Store } from "@ngrx/store";
import { selectManageMode } from "../tool-belt.selector";

@Injectable({
    providedIn: 'root'
})
export class SelectCategoryFacade implements ISelectCategoryFacade{
    constructor(private store: Store){}

    selectManageMode() {
       return this.store.select(selectManageMode);
    }
}
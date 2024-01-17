/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";

export interface ICategoryScopeFacade {
    getLocalStorageUpdate(): Observable<string>;
}

export const CATEGoRY_SCOPE_FACADE_TOKEN = new InjectionToken<ICategoryScopeFacade>('CATEGoRY_SCOPE_FACADE_TOKEN');
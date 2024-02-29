/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';

export interface IAddNewSpecificationFacade {
    closeWindow(): void;
    windowResize(height: number): void;
    showWindow(): void;
}

export const ADD_NEW_SPECIFICATION_FACADE_TOKEN = new InjectionToken<IAddNewSpecificationFacade>('ADD_NEW_SPECIFICATION_FACADE_TOKEN');

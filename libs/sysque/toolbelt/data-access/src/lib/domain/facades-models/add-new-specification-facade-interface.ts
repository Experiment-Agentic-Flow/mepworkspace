/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { AddProjectInfo } from 'libs/sysque/toolbelt/feature/src/lib/models/add-project-info';
import { AddProjectReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/add-project-return-codes';

export interface IAddNewSpecificationFacade {
    closeWindow(): void;
    windowResize(height: number): void;
    showWindow(): void;
    addProject(addProjectInfo: AddProjectInfo): AddProjectReturnCodes;
    updateDispatchLocalStorage(key: string, value: any): any;
}

export const ADD_NEW_SPECIFICATION_FACADE_TOKEN = new InjectionToken<IAddNewSpecificationFacade>('ADD_NEW_SPECIFICATION_FACADE_TOKEN');

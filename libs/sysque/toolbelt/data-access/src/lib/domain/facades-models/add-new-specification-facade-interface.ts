/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { AddProjectReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/add-project-return-codes';

export interface IAddNewSpecificationFacade {
    closeWindow(): void;
    windowResize(height: number): void;
    showWindow(): void;
    addProject(isRename: boolean, newProjectName: string, oldName?: string): AddProjectReturnCodes;
}

export const ADD_NEW_SPECIFICATION_FACADE_TOKEN = new InjectionToken<IAddNewSpecificationFacade>('ADD_NEW_SPECIFICATION_FACADE_TOKEN');

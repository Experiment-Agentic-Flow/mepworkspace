/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { ProjectRecords } from 'libs/sysque/toolbelt/feature/src/lib/models/project-records';
import { Observable } from 'rxjs';

export interface ISpecificationSettingsFacade {
    closeWindow(): void;
    windowResize(height: number): void;
    showWindow(): void;
    onAddProjectClick(width: number, height: number): void;
    getProjectsList(): Observable<ProjectRecords[]>;
    updateProjectList(): void;
}

export const SPECIFICATION_SETTINGS_FACADE_TOKEN = new InjectionToken<ISpecificationSettingsFacade>('SPECIFICATION_SETTINGS_FACADE_TOKEN');

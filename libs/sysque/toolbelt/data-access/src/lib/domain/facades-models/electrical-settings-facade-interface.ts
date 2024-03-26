/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { ElectricalSettingsInformation } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-information';
import { ElectricalSettingsStatusChanges } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-return';
import { ElectricalSettingsShortcuts } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-shortcuts';
import { Observable } from 'rxjs';
import { Item } from '../item';

export interface IElectricalSettingsFacade {
    closeWindow(): void;
    getElectricalSystemsInformation():  Observable<ElectricalSettingsInformation>;
    getElectricalShortcutsModifiersInformation(): Observable<ElectricalSettingsShortcuts>;
    getInvalidShortcuts(electricalSettingsChanges: ElectricalSettingsInformation): Observable<ElectricalSettingsStatusChanges[]>;
    applyPreferences(electricalSettingsChanges: ElectricalSettingsInformation): void;
    showWindow(): void;
    getFittings(systemName: string, categoryName: string): Item[];
    updateLocalStorage(key: string, value: any): void;
    getLocalStorage(key: string): any;
}

export const ELECTRICAL_SETTINGS_FACADE_TOKEN = new InjectionToken<IElectricalSettingsFacade>('ELECTRICAL_SETTINGS_FACADE_TOKEN');
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import {
  ElectricalSettingsInformation,
  ElectricalSettingsObjectInformation,
} from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-information';
import { ElectricalSettingsStatusResult } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-return';
import { ElectricalSettingsObject } from 'libs/sysque/toolbelt/feature/src/lib/models/electrical-settings-shortcuts';
import { Observable } from 'rxjs';
import { Item } from '../item';

export interface IElectricalSettingsFacade {
  closeWindow(): void;
  getElectricalSystemsInformation(): Observable<ElectricalSettingsObjectInformation>;
  getElectricalShortcutsModifiersInformation(): Observable<ElectricalSettingsObject>;
  getInvalidShortcuts(
    electricalSettingsChanges: ElectricalSettingsInformation
  ): Observable<ElectricalSettingsStatusResult>;
  applyPreferences(electricalSettingsChanges: ElectricalSettingsInformation): void;
  getFittings(systemName: string, categoryName: string): Observable<Item[]>;
  updateLocalStorage(key: string, value: any): void;
  onWindowResize(height: number): void
}

export const ELECTRICAL_SETTINGS_FACADE_TOKEN = new InjectionToken<IElectricalSettingsFacade>(
  'ELECTRICAL_SETTINGS_FACADE_TOKEN'
);

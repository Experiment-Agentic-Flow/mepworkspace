/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ElectricalSettingsState } from './electrical-settings-reducer';
import { Store } from '@ngrx/store';
import { Observable, from } from 'rxjs';
import { IElectricalSettingsFacade } from '../../../../../data-access/src/lib/domain/facades-models/electrical-settings-facade-interface';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { ElectricalSettingsInformation, ElectricalSettingsObjectInformation } from '../../models/electrical-settings-information';
import { ElectricalSettingsStatusResult } from '../../models/electrical-settings-return';
import { ElectricalSettingsObject } from '../../models/electrical-settings-shortcuts';
import {
  GetElectricalShortcutsModifiersInformation,
  GetElectricalSystemsInformation,
  GetInvalidShortcuts,
} from './electrical-settings-actions';
import {
  selectElectricalInformation,
  selectElectricalShortcuts,
  selectInvalidShortcuts,
} from './electrical-settings-selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../../constants/global-constants';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';

@Injectable({
  providedIn: 'root',
})
export class ElectricalSettingsFacade implements IElectricalSettingsFacade {
  constructor(
    private store: Store<ElectricalSettingsState>,
    private backendService: BackendService,
    private localStorage: LocalStorageService,
    private service: CallsService,
  ) {}

  public onWindowResize(height: number): void {
    this.service.onWindowResize(GlobalConstants.ChangeHeight, height);
  }

  public getElectricalSystemsInformation(): Observable<ElectricalSettingsObjectInformation> {
    this.store.dispatch(GetElectricalSystemsInformation());
    return this.store.select(selectElectricalInformation);
  }

  public getElectricalShortcutsModifiersInformation(): Observable<ElectricalSettingsObject> {
    this.store.dispatch(GetElectricalShortcutsModifiersInformation());
    return this.store.select(selectElectricalShortcuts);
  }

  public getInvalidShortcuts(
    electricalSettingsChanges: ElectricalSettingsInformation
  ): Observable<ElectricalSettingsStatusResult> {
    this.store.dispatch(GetInvalidShortcuts({ electricalSettings: electricalSettingsChanges }));
    return this.store.select(selectInvalidShortcuts);
  }

  public applyPreferences(electricalSettingsChanges: ElectricalSettingsInformation): void {
    this.backendService.onApplyPreferencesClick(electricalSettingsChanges);
  }

  public closeWindow(): void {
    this.backendService.onCloseWindow();
  }

  public getFittings(systemName: string, categoryName: string): Observable<Item[]> {
    return from<Promise<Item[]>>(
      this.backendService.messageHandler.sendRequestAsync(GlobalConstants.GetFittingsBySystemNameAndCategory, [
        systemName,
        categoryName,
        false
      ])
    );
  }

  public updateLocalStorage(key: string, value: any): void {
    this.localStorage.updateStorage(key, value);
  }
}

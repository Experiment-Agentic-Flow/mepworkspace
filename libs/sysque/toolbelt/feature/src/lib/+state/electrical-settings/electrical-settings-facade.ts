/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ElectricalSettingsState } from "./electrical-settings-reducer";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import { IElectricalSettingsFacade } from "../../../../../data-access/src/lib/domain/facades-models/electrical-settings-facade-interface";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { ElectricalSettingsInformation } from "../../models/electrical-settings-information";
import { ElectricalSettingsStatusChanges } from "../../models/electrical-settings-return";
import { ElectricalSettingsShortcuts } from "../../models/electrical-settings-shortcuts";
import { GetElectricalShortcutsModifiersInformation, GetElectricalSystemsInformation, GetInvalidShortcuts } from "./electrical-settings-actions";
import { selectElectricalInformation, selectElectricalShortcuts, selectInvalidShortcuts } from "./electrical-settings-selector";
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from "../../constants/global-constants";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

@Injectable({
    providedIn: 'root'
})
export class ElectricalSettingsFacade implements IElectricalSettingsFacade {
    constructor(private store: Store<ElectricalSettingsState>, private backendService: BackendService, private localStorage: LocalStorageService) {}

    getElectricalSystemsInformation(): Observable<ElectricalSettingsInformation> {
        this.store.dispatch(GetElectricalSystemsInformation());
        return this.store.select(selectElectricalInformation);
    }

    getElectricalShortcutsModifiersInformation(): Observable<ElectricalSettingsShortcuts> {
        this.store.dispatch(GetElectricalShortcutsModifiersInformation());
        return this.store.select(selectElectricalShortcuts);
    }

    getInvalidShortcuts(electricalSettingsChanges: ElectricalSettingsInformation): Observable<ElectricalSettingsStatusChanges[]> {
        this.store.dispatch(GetInvalidShortcuts({ electricalSettings: electricalSettingsChanges }))
        return this.store.select(selectInvalidShortcuts);
    }

    applyPreferences(electricalSettingsChanges: ElectricalSettingsInformation): void {
        this.backendService.onApplyPreferencesClick(electricalSettingsChanges)
    }

    showWindow(): void {
        this.backendService.onShowWindow();
    }

    closeWindow(): void {
        this.backendService.onCloseWindow();
    }

    getFittings(systemName: string, categoryName: string): Item[] {
        return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
    }

    updateLocalStorage(key: string, value: any): void {
        this.localStorage.updateStorage(key, value);
    }

    getLocalStorage(key: string): any{
        return this.localStorage.getStorage(key);
    }
}
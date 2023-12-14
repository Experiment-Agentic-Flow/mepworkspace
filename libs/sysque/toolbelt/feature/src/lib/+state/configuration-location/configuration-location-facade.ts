/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import * as ConfigurationLocationSelector from './configuration-location-selector';
import { ConfigurationLocationState } from "./configuration-location-reducer";
import { Store } from "@ngrx/store";
import { CallsService } from "../../../../../utils/src/lib/backend-calls/calls-backend-service";
import { Observable } from "rxjs";
import { GetFolderPath } from "./configuration-location-actions";
import { UpdateSystemInfo } from "../toolbelt.actions";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";

@Injectable({
    providedIn: 'root'
})
export class ConfigurationLocationFacade {
    constructor(private store: Store<ConfigurationLocationState>, private backendCallsService: CallsService, private localStorage: LocalStorageService) { }

    folderPath$ = this.store.select(ConfigurationLocationSelector.selectFolderPath);

    closeWindow(): Observable<boolean> {
        return this.backendCallsService.OnCloseWindow('OnCloseWindow');
    }

    windowResize(height: number){
        this.backendCallsService.OnWindowResize('ChangeDimensions', height);
    }

    folderSelection(){
        this.store.dispatch(GetFolderPath());
        return this.store.select(ConfigurationLocationSelector.selectFolderPath);
    }

    changeFolderPath(){
        this.store.dispatch(UpdateSystemInfo());
    }

    getFolderPath(){
        return this.localStorage.getStorage("folderChange");
    }

    setFolderPath(path: string){
        this.localStorage.updateStorage("folderChange", path);
    }
}
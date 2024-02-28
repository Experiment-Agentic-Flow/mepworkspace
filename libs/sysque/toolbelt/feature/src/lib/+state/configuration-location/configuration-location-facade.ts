/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import * as ConfigurationLocationSelector from './configuration-location-selector';
import { ConfigurationLocationState } from './configuration-location-reducer';
import { Store } from '@ngrx/store';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';
import { Observable } from 'rxjs';
import { GetFolderPath } from './configuration-location-actions';
import { UpdateSystemInfo } from '../toolbelt.actions';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { IConfigurationLocationFacade } from '../../../../../data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { GlobalConstants } from '../../constants/global-constants';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';

@Injectable({
  providedIn: 'root',
})
export class ConfigurationLocationFacade implements IConfigurationLocationFacade {
  constructor(
    private store: Store<ConfigurationLocationState>,
    private backendCallsService: CallsService,
    private localStorage: LocalStorageService,
    public backendService: BackendService,
  ) {}

  getLocalStorage(key: string) {
    return this.localStorage.getStorage(key);
  }

  showWindow() {
    this.backendService.onShowWindow();
  }

  updateLocalStorage(key: string, value: any) {
    this.localStorage.updateStorage(key, value);
  }

  closeWindow(): Observable<boolean> {
    return this.backendCallsService.OnCloseWindow('OnCloseWindow');
  }

  windowResize(height: number) {
    this.backendCallsService.OnWindowResize('ChangeDimensions', height);
  }

  folderSelection() {
    this.store.dispatch(GetFolderPath());
    return this.store.select(ConfigurationLocationSelector.selectFolderPath);
  }

  updateSystemInfo(): void {
    this.store.dispatch(UpdateSystemInfo());
  }

  getFolderPath(): string {
    return this.localStorage.getStorage(GlobalConstants.CONFIGURATION_LOCATION);
  }

  setFolderPath(path: string): void {
    this.localStorage.updateStorage(GlobalConstants.CONFIGURATION_LOCATION, path);
  }
}

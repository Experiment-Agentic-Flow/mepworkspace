import { Inject, Injectable } from '@angular/core';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';

import { from, Observable, of } from 'rxjs';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {

  private environment;

  constructor(@Inject(AssembliesConfig) private assembliesConfig: AssembliesConfig, @Inject(AssetManagerConfig) private assetManager: IAssetManager ) {
    this.environment = this.assembliesConfig.assetManagerEnvironment as "prod" | "stg";
  }

  configAuth(): Observable<boolean> {
    const assetManagerConfigured = this.assetManager;
    console.log(assetManagerConfigured);
    return of(true);
  }
}



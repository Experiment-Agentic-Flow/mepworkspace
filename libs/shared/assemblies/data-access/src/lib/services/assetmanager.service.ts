import { Inject, Injectable } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';

import { from, Observable } from 'rxjs';
import { AssetManagerConfig } from '../config/asseetmanager-config.service';
import { AssembliesConfig } from '../config/assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {

  private environment;

  constructor(@Inject(AssembliesConfig) private assembliesConfig: AssembliesConfig, @Inject(AssetManagerConfig) private assetManager: IAssetManager ) {
    this.environment = this.assembliesConfig.assetManagerEnvironment as "prod" | "stg";
  }

  configAuth(accessToken: string, idToken: string): Observable<boolean> {
    const assetManagerConfigured = this.assetManager.configureAuth(this.environment, accessToken, idToken);
    console.log(assetManagerConfigured);
    return from(assetManagerConfigured);
  }
}



import { Inject, Injectable, INJECTOR } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';

import { from, Observable } from 'rxjs';
import { AssetManagerAbstract } from './assetmanager-abstract.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {

  constructor(private assetManager: AssetManagerAbstract) {}

  configAuth(environment: string, accessToken: string, idToken: string): Observable<boolean> {
    
    const env = environment === 'prod'? 'prod' : 'stage';

    const assetManagerConfigured = this.assetManager.configureAuth(env, accessToken, idToken);
    console.log(assetManagerConfigured);
    return from(assetManagerConfigured);
  }

  create(name: string) {
    this.assetManager.createAsset(name);
  }

  async addItem(id: string, item: AssemblyItem) {
    await this.assetManager.addItemInAsset(id, new Map(Object.entries(item)));
  }

  async save() {
    await this.assetManager.saveAssetToDO();
  }
}



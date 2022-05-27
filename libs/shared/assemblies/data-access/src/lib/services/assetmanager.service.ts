import { Inject, Injectable, INJECTOR } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';

import { from, Observable } from 'rxjs';
import { AssetManagerAbstract } from './assetmanager-abstract.service';

type IdentityEnv = "stg" | "prod";

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {

  constructor(private assetManager: AssetManagerAbstract) {}

  configAuth(env: string, accessToken: string, idToken: string): Observable<boolean> {
    if(env !== 'prod') {
      env = 'stg';
    }
debugger;
    return from(this.assetManager.configureAuth(env, accessToken, idToken));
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



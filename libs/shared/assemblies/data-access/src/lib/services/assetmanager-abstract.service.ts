import { Injectable, InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';


@Injectable()
export abstract class AssetManagerAbstract {
  
  abstract configureAuth(env: string, accessToken: string, idToken: string): Observable<boolean>
    
  abstract createAsset(name: string);

  abstract addItemInAsset(id: string, item: Map<string, string>);

  abstract saveAssetToDO() 
}
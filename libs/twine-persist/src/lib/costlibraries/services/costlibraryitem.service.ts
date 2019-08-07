import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryItemService extends CrudService {
  
  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // items is from the prefix of controller name, ItemsController
    super(env.costLibraryURI, "items", http);
  }

  switchCenter(libraryId: string, centerName: string, centerId: string) {
    let url = `switchcenter?libraryId=${libraryId}`;
    if (centerName) {
      url += `&centerName=${centerName}&centerId=${centerId}`;
    }
    return this.getRequest(url);
  }
}
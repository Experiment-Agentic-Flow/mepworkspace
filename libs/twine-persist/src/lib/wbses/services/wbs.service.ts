import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { WbsDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbs';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WbsService extends CrudService {

  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbs is from the prefix of controller name, WorkBreakDownsController
    super(env.wbsURI, "workbreakdowns", http);
  }

    // Somehow, WbsItemsEffects doesn't like get<T>
    getWbses(): Observable<WbsDto[]> {
      return this.get<WbsDto[]>();
    }
}

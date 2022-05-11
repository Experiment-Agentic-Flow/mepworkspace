import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
//import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { WbsDto } from '../models/dto/wbs';
import { Observable } from 'rxjs';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { CrudService } from '@hcworkspace/ecui/twine-persist';

@Injectable({
  providedIn: 'root'
})
export class WbsService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbs is from the prefix of controller name, WorkBreakDownsController
    super(env.wbsURI, 'workbreakdowns', http);
  }

  // Somehow, WbsItemsEffects doesn't like get<T>
  getWbses(): Observable<WbsDto[]> {
    return this.get<WbsDto[]>();
  }
}

import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MockCrudService } from '../../mock.crud.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';

/*
@Injectable({
  providedIn: 'root'
})
*/
export class MockCostLibraryItemService extends MockCrudService {
   public env: TwinePersistConfig;

  constructor() {
    super();
  }
}
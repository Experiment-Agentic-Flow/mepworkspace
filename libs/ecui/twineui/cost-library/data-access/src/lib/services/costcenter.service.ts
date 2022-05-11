import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '../config/cost-library.config';

@Injectable({
  providedIn: 'root'
})
export class CostCenterService extends CrudService {
  constructor(http: HttpClient, @Inject(CostLibraryConfig) public env: CostLibraryConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.costLibraryURI, 'costcenters', http);
  }
}

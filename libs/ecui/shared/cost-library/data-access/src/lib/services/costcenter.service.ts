import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

@Injectable({
  providedIn: 'root',
})
export class CostCenterService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.costLibraryURI, 'costcenters', http);
  }
}

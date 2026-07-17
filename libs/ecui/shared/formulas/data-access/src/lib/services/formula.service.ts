import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { Observable } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

@Injectable({
  providedIn: 'root',
})
export class FormulaService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // formulas is from the prefix of controller name, FormulasController
    super(env.costLibraryURI, 'formulas', http);
  }

  getFormulas(): Observable<FormulaDto[]> {
    return this.get<FormulaDto[]>();
  }
}

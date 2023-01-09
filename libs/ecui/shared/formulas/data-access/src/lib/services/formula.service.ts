import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { FormulaDto } from '@hcworkspace/ecui/shared/formulas/feature';
import { Observable } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';

@Injectable({
  providedIn: 'root'
})
export class FormulaService extends CrudService {
  constructor(http: HttpClient, @Inject(CostLibraryConfig) public env: CostLibraryConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // formulas is from the prefix of controller name, FormulasController
    super(env.costLibraryURI, 'formulas', http);
  }

  getFormulas(): Observable<FormulaDto[]> {
    return this.get<FormulaDto[]>();
  }
}

import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CostLibraryDto, CostLibraryCreateDto } from '../models/costlibrary';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryService extends CrudService {

  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.costLibraryURI, "libraries", http);
  }

  // Library specific ops
  createCostLibrary(costLibrary: CostLibraryCreateDto): Observable<CostLibraryCreateDto> {
    return this.postRequest<CostLibraryCreateDto>("create", costLibrary)
      .pipe(tap(data => console.log('createCostLibrary: ' + JSON.stringify(data))));
  }

  // TODO: Return Spreadsheet
  getLibraryForSpreadsheet(id: string): Observable<any> {
    return this.getRequest<any>(`${id}/spreadsheet`);
  }

  // May not need these if using super's
  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.get<CostLibraryDto[]>();
  }

  deleteCostLibrary(id: string): Observable<boolean> {
    return this.delete(id);
  }

  updateCostLibrary(values: {[key: string]: any}): Observable<CostLibraryDto> {
    return this.update<CostLibraryDto>(values);
  }
}
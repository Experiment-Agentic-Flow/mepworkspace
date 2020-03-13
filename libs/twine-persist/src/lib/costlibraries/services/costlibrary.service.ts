import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CostLibraryDto, CostLibraryCreateDto } from '../models/costlibrary';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { LibraryDataDto } from 'apps/twineui/src/app/dto/librarydata';
import { LibraryForSpreadsheet } from '../../+state/costlibraries/costlibraries.reducer';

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
    return this.postRequest<CostLibraryCreateDto>("create", costLibrary);
  }

  // TODO: Return Spreadsheet
  getLibraryForSpreadsheet(id: string): Observable<LibraryDataDto> {
    return this.getRequest<any>(`${id}/spreadsheet`);
  }

  // Somehow, CostLibrariesEffects doesn't like get<T>
  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.get<CostLibraryDto[]>();
  }

  checkWbsTypeIsInUse(wbsTypeId: string): Observable<boolean>{
    return this.getRequest<boolean>(`${wbsTypeId}/inUse`);
  }

  checkWbsTypeIsInUseAndOnline(wbsTypeId: string): Observable<boolean>{
    return this.getRequest<boolean>(`${wbsTypeId}/inUsedAndOnline`);
  }

  getCostLibrariesWithCostCenters(): Observable<CostLibraryDto[]> {
    return this.getRequest<CostLibraryDto[]>("LibrariesWithCostCenter");
  }
}

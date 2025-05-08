import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CostLibraryDto, CostLibraryCreateDto } from '../models/dto/costlibraries/costlibrary';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { ItemDto } from '../models/dto/costlibraries/item';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { LibraryDataDto } from '../models/dto/costlibraries/librarydata';
import { AssemblyDto } from '../models/assembly';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryService extends CrudService {
  constructor(http: HttpClient, @Inject(CostLibraryConfig) public env: CostLibraryConfig) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.costLibraryURI, 'libraries', http);
  }

  // Library specific ops
  createCostLibrary(costLibrary: CostLibraryCreateDto): Observable<CostLibraryCreateDto> {
    return this.postRequest<CostLibraryCreateDto>('create', costLibrary);
  }

  // TODO: Return Spreadsheet
  getLibraryForSpreadsheet(id: string): Observable<LibraryDataDto> {
    return this.getRequest<any>(`${id}/spreadsheet`);
  }

  // Somehow, CostLibrariesEffects doesn't like get<T>
  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.get<CostLibraryDto[]>();
  }

  getCostLibraryItems(id: string): Observable<ItemDto[]> {
    return this.getRequest<ItemDto[]>(`${id}/items`);
  }

  getCostLibraryAssemblies(id: string): Observable<AssemblyDto[]> {
    return this.getRequest<AssemblyDto[]>(`${id}/assemblies`);
  }

  checkWbsTypeIsInUse(wbsTypeId: string): Observable<boolean> {
    return this.getRequest<boolean>(`${wbsTypeId}/inUse`);
  }

  checkWbsTypeIsInUseAndOnline(wbsTypeId: string): Observable<boolean> {
    return this.getRequest<boolean>(`${wbsTypeId}/inUsedAndOnline`);
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.postRequest<boolean>('CheckWbsIsInUse', wbsIds);
  }

  getCostLibrariesWithCostCenters(): Observable<CostLibraryDto[]> {
    return this.getRequest<CostLibraryDto[]>('LibrariesWithCostCenter');
  }

  importItems(id: string, formData: FormData): Observable<LibraryDataDto> {
    return this.postForm<LibraryDataDto>(`${id}/import`, formData);
  }
  removeWbs (id:string, input : string[]): Observable<LibraryDataDto>{
    return this.patch<LibraryDataDto>(`wbs/${id}`,input);
  }

  mergeCostLibrary(sourceId:string, destinationId: string): Observable<LibraryDataDto> {
    return this.postRequest<LibraryDataDto>(`merge/${destinationId}`, JSON.stringify(sourceId));
  }

}

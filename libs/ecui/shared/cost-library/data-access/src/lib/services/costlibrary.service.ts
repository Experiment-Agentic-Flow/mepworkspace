import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryDto } from '../models/dto/costlibraries/cost-library-dto.interface';
import { CostLibraryCreateDto } from '../models/dto/costlibraries/cost-library-create-dto.interface';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { LibraryDataDto } from '../models/dto/costlibraries/librarydata';
import { AssemblyDto } from '../models/assembly';

@Injectable({
  providedIn: 'root',
})
export class CostLibraryService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // libraries is from the prefix of controller name, LibrariesController
    this.apiUri = `${env.costLibraryURI}/libraries`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  // Multipart upload: use only Accept-Language so the browser sets multipart/form-data (incl. boundary)
  private postForm<T>(requestTarget: string, formData: FormData): Observable<T> {
    const headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    return this.http.post<T>(this.getApiUri(requestTarget), formData, { headers });
  }

  // Library specific ops
  createCostLibrary(costLibrary: CostLibraryCreateDto): Observable<CostLibraryCreateDto> {
    return this.http.post<CostLibraryCreateDto>(this.getApiUri('create'), costLibrary, { headers: this.getHeaders() });
  }

  get(): Observable<CostLibraryDto[]> {
    return this.http.get<CostLibraryDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  // Somehow, CostLibrariesEffects doesn't like get<T>
  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.http.get<CostLibraryDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  getById(id: string): Observable<LibraryDataDto> {
    return this.http.get<LibraryDataDto>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  getCostLibraryAssemblies(id: string): Observable<AssemblyDto[]> {
    return this.http.get<AssemblyDto[]>(this.getApiUri(`${id}/assemblies`), { headers: this.getHeaders() });
  }

  checkWbsTypeIsInUse(wbsTypeId: string): Observable<boolean> {
    return this.http.get<boolean>(this.getApiUri(`${wbsTypeId}/inUse`), { headers: this.getHeaders() });
  }

  checkWbsTypeIsInUseAndOnline(wbsTypeId: string): Observable<boolean> {
    return this.http.get<boolean>(this.getApiUri(`${wbsTypeId}/inUsedAndOnline`), { headers: this.getHeaders() });
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.http.post<boolean>(this.getApiUri('CheckWbsIsInUse'), wbsIds, { headers: this.getHeaders() });
  }

  getCostLibrariesWithCostCenters(): Observable<CostLibraryDto[]> {
    return this.http.get<CostLibraryDto[]>(this.getApiUri('LibrariesWithCostCenter'), { headers: this.getHeaders() });
  }

  importItems(id: string, formData: FormData): Observable<LibraryDataDto> {
    return this.postForm<LibraryDataDto>(`${id}/import`, formData);
  }

  removeWbs(id: string, input: string[]): Observable<LibraryDataDto> {
    return this.http.patch<LibraryDataDto>(this.getApiUri(`wbs/${id}`), input, { headers: this.getHeaders() });
  }

  mergeCostLibrary(sourceId: string, destinationId: string): Observable<LibraryDataDto> {
    return this.http.post<LibraryDataDto>(this.getApiUri(`merge/${destinationId}`), JSON.stringify(sourceId), {
      headers: this.getHeaders(),
    });
  }

  update(id: string, patch: JsonPatch): Observable<LibraryDataDto> {
    return this.http.patch<LibraryDataDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}

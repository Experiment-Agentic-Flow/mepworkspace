import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { AssemblyDto } from '../models/assembly';

@Injectable({
  providedIn: 'root',
})
export class CostLibraryAssemblyService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // assemblies is from the prefix of controller name, AssembliesController
    this.apiUri = `${env.costLibraryURI}/assemblies`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  // Somehow, AssembliesEffects doesn't like get<T>
  getAssemblies(): Observable<AssemblyDto[]> {
    return this.http.get<AssemblyDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  getById(id: string): Observable<AssemblyDto> {
    return this.http.get<AssemblyDto>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  add(value: AssemblyDto): Observable<AssemblyDto> {
    return this.http.post<AssemblyDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<AssemblyDto> {
    return this.http.patch<AssemblyDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  uploadImage(file: FormData): Observable<string> {
    // Multipart upload: use only Accept-Language so the browser sets multipart/form-data (incl. boundary)
    const headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    return this.http.post(this.getApiUri('UploadImage'), file, { headers, responseType: 'text' });
  }

  deleteImage(fileDetails: FormData): Observable<boolean> {
    const headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    return this.http.post<boolean>(this.getApiUri('DeleteImage'), fileDetails, { headers });
  }

  downloadImage(imgId: string): Observable<ArrayBuffer> {
    return this.http.get<ArrayBuffer>(this.getApiUri(`DownloadImage/${imgId}`), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}

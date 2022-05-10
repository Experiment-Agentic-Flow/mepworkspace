import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { Observable } from 'rxjs';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '../../../../../../twineui/cost-library/data-access/src/lib/config/cost-library.config';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryAssemblyService extends CrudService {
  constructor(http: HttpClient, @Inject(CostLibraryConfig) public env: CostLibraryConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // assemblies is from the prefix of controller name, AssembliesController
    super(env.costLibraryURI, 'assemblies', http);
  }

  // Somehow, AssembliesEffects doesn't like get<T>
  getAssemblies(): Observable<AssemblyDto[]> {
    return this.get<AssemblyDto[]>();
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.postRequest<boolean>('CheckWbsIsInUse', wbsIds);
  }

  uploadImage(file: FormData): Observable<string> {
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    this.headers.append('Content-Type', 'multipart/form-data');
    this.headers.append('responseType', 'text');
    return this.client.post(this.getApiUri('UploadImage'), file, { headers: this.headers, responseType: 'text' });
  }

  deleteImage(fileDetails: FormData): Observable<boolean> {
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    this.headers.append('Content-Type', 'multipart/form-data');
    this.headers.append('responseType', 'text');
    return this.client.post<boolean>(this.getApiUri('DeleteImage'), fileDetails, { headers: this.headers });
  }

  downloadImage(imgId: string): Observable<ArrayBuffer> {
    return this.getRequest<ArrayBuffer>(`DownloadImage/${imgId}`);
  }
}

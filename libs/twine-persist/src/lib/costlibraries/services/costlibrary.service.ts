import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CostLibraryDto, CostLibraryCreateDto } from '../models/costlibrary';

// Base class for all CRUD services (which can be used in persist layer) based on oldtwine's
// Or you can use them w/o persist!
// TODO: Move to right folder and add unit tests
export class CrudService
{
  // serviceUri: Value like "http://localhost:49792" to be injected from config svc, for given type (and its related ones like item to library)
  // area: E.g. libraries. Must match of controller's
  constructor(serviceUri: string, area: string, protected client: HttpClient)
  {
    // TODO: Remove when no longer offline
    if (serviceUri.startsWith("api")){
      // Existing stuff w/o using persist
      this.apiUri = serviceUri;
    }
    else{
      // TODO: customer/abc
      this.apiUri = `${serviceUri}/customer/abc/${area}`;
    }    
    //console.log(`CrudService: apiUri=${this.apiUri}`);
  }

  // Public CRUD ops
  get<T>(): Observable<T> {
    return this.getRequest<T>("");
  }

  getById<T>(id: string): Observable<T> {
    return this.getRequest<T>(id);
  }

  // Renamed from add
  create<T>(value: T): Observable<T> {
      return this.postRequest<T>("", value);
  }

  // values must have id
  update<T>(values: {[key: string]: any}): Observable<T> {
    let id = values["id"];
    return this.patchRequest<T>(id, values);
  }

  delete(id: string): Observable<boolean> {
    return this.deleteRequest<boolean>(id);
  }

  // CRUD impl. (asynchrounous)
  protected getRequest<T>(requestTarget: string): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client.get<T>(requestTarget);
  }

  protected postRequest<T>(requestTarget: string, value: T | undefined): Observable<T> {
      requestTarget = this.getApiUri(requestTarget);
      return this.client.post<T>(requestTarget, value, { headers: this.headers });
  }

  // requestTarget could just be entity's id
  // Must use JSON patch format: http://jsonpatch.com/
  protected patchRequest<T>(requestTarget: string, values: {[key: string]: any}): Observable<T> {
      requestTarget = this.getApiUri(requestTarget);
      //console.log("patchRequest", requestTarget)
      return this.client.patch<T>(requestTarget, this.buildJsonPatch(values));
  }

  // Still need these puts?
  protected putRequest<T>(requestTarget: string, value: T | undefined): Observable<T> {
      requestTarget = this.getApiUri(requestTarget);
      return this.client.put<T>(requestTarget, value);
  }

  protected putRequestWithReturn<TSend, TReceive>(requestTarget: string, value: TSend | undefined): Observable<TReceive> {
      requestTarget = this.getApiUri(requestTarget);
      return this.client.put<TReceive>(requestTarget, value);
  }

  protected deleteRequest<T>(requestTarget: string): Observable<T> {
      requestTarget = this.getApiUri(requestTarget);
      return this.client.delete<T>(requestTarget);
  }

  // Helpers
  protected getApiUri(requestTarget: string): string {
      return `${this.apiUri}/${requestTarget}`;
  }

  protected buildJsonPatch(values: {[key: string]: any}): object[] {
    let items = [];
    for (let key in values){
      if (key !== "id"){
        let item = {op: "replace", path: `/${key}`, value: values[key]};
        items.push(item);
      }
    }
    return items;
  }

  protected readonly headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  protected readonly apiUri: string;
}

@Injectable({
  providedIn: 'root'
})
export class CostLibraryService extends CrudService {
  
  constructor(http: HttpClient) {
    // Use persist or not    
    // For dev, server side (mongo and CL svc) must be installed and running before using persist
    // If not using persist, pass "api/costlibraries" to super; otherwise, pass "http://localhost:49792"
    // TODO: Add costLibraryURI to configuration service/PersistConfig
    super("http://localhost:49792", "libraries", http);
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
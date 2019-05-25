import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

// Base class for all CRUD services (which can be used in persist layer) based on oldtwine's
// Or you can use them w/o persist!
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
        // TODO: Move costlibraries to micro services in case they have different URI
        this.apiUri = `${serviceUri}/${area}`;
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

  update<T>(id: string, patch: JsonPatch){
    return this.patchRequest<T>(id, patch);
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
  protected patchRequest<T>(requestTarget: string, patch: JsonPatch): Observable<T> {
      requestTarget = this.getApiUri(requestTarget);
      //console.log("patchRequest", requestTarget)
      return this.client.patch<T>(requestTarget, patch.items);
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

  protected readonly headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  protected readonly apiUri: string;
}

// Use other if bette. See http://jsonpatch.com/ for ref
export class JsonPatch{
  items: object[] = [];

  add(path: string, value: any) {
    this.checkPath(path);
    this.items.push({ op: "add", path: this.checkPath(path), value: value});
  }

  replace(path: string, value: any) {
    this.items.push({ op: "replace", path: this.checkPath(path), value: value});
  }

  remove(path: string) {
    this.items.push({ op: "remove", path: this.checkPath(path)});
  }

  private checkPath(path: string): string {
    if (!path.startsWith("/")){
      path = "/" + path;
    }
    return path;
  }
}
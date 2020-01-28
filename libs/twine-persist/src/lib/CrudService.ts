import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Base class for all CRUD services (which can be used in persist layer) based on oldtwine's
// Or you can use them w/o persist!
export class CrudService {
  // serviceUri: Value like "http://localhost:49792" to be injected from config svc, for given type (and its related ones like item to library)
  // area: E.g. libraries. Must match of controller's
  constructor(serviceUri: string, area: string, protected client: HttpClient) {
    // TODO: Remove when no longer offline
    if (serviceUri.startsWith("api")) {
      // Existing stuff w/o using persist
      this.apiUri = serviceUri;
    }
    else {
      // TODO: Move costlibraries to micro services in case they have different URI
      this.apiUri = `${serviceUri}/${area}`;
    }
    //console.log(`CrudService: apiUri=${this.apiUri}`);
  }

  // TODO: (ED - 061619)  The generic type parameter really should be on the class, not the method.
  // On the method, it doesn't really type protect anything.

  // Public CRUD ops
  get<T>(): Observable<T> {
    return this.getRequest<T>("");
  }

  getById<T>(id: string): Observable<T> {
    return this.getRequest<T>(id);
  }

  // Prefer shorter name
  add<T>(value: T): Observable<T> {
    return this.postRequest<T>("", value);
  }

  update<T>(id: string, patch: JsonPatch): Observable<T> {
    return this.patchRequest(id, patch);
  }

  delete(id: string): Observable<boolean> {
    return this.deleteRequest<boolean>(id);  // = Observable<any>
  }

  // For entities that support soft-delete
  restore<T>(id: string): Observable<T> {
    return this.getRequest<T>(`${id}/restore`);
  }

  duplicate<T>(id: string): Observable<T> {
    return this.getRequest<T>(`${id}/duplicate`);
  }

  // CRUD impl. (asynchrounous)
  protected getRequest<T>(requestTarget: string): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client.get<T>(requestTarget, { headers: this.getHeaders, params: this.getParams});
  }

  protected postRequest<T>(requestTarget: string, value: any | undefined): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client.post<T>(requestTarget, value, { headers: this.getHeaders, params: this.getParams});
  }

  // requestTarget could just be entity's id
  // Must use JSON patch format: http://jsonpatch.com/
  protected patchRequest<T>(requestTarget: string, patch: JsonPatch): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    //console.log("patchRequest", requestTarget)
    return this.client.patch<T>(requestTarget, patch.items, { headers: this.getHeaders, params: this.getParams });
  }

  protected deleteRequest<T>(requestTarget: string): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client.delete<T>(requestTarget, { headers: this.getHeaders, params: this.getParams });
  }

  // Helpers
  protected getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }

  protected headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  protected readonly apiUri: string;

  get getHeaders(): HttpHeaders {
    this.headers = this.headers.append('LanguageId', localStorage.getItem('languageId'));
    return this.headers;
  }
  protected params = new HttpParams().set('culture', 'en-US');   

  get getParams(): HttpParams {
    this.params = this.params.set('culture', localStorage.getItem('languageId'));
    return this.params;
  }
}

// Use other if bette. See http://jsonpatch.com/ for ref
export class JsonPatch {
  items: object[] = [];

  add(path: string, value: any) {
    this.checkPath(path);
    this.items.push({ op: "add", path: this.checkPath(path), value: value });
  }

  // Callers make sure unique path
  replace(path: string, value: any) {
    this.items.push({ op: "replace", path: this.checkPath(path), value: value });
  }

  remove(path: string) {
    this.items.push({ op: "remove", path: this.checkPath(path) });
  }

  move(toPath: string, fromPath: string) {
    this.items.push({ op: "move", from: this.checkPath(fromPath), path: this.checkPath(toPath) });
  }

  // TODO: More ops when needed

  private checkPath(path: string): string {
    // allow dotted paths, convert to dots to slash
    path = path.replace(/\./g, "/");

    if (!path.startsWith("/")) {
      path = "/" + path;
    }

    return path;
  }
}

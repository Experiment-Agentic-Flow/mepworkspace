import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

// Base class for all CRUD services (which can be used in persist layer) based on oldtwine's
// Or you can use them w/o persist!

export class CrudService {
  // serviceUri: Value like "http://localhost:49792" to be injected from config svc, for given type (and its related ones like item to library)
  // area: E.g. libraries. Must match of controller's
  constructor(serviceUri: string, area: string, protected client: HttpClient) {
    // TODO: Move costlibraries to micro services in case they have different URI
    this.apiUri = `${serviceUri}/${area}`;
  }

  get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.setHeader(CrudService.keyAcceptLanguage, languageId);
    }
    return this.headers;
  }

  protected setHeader(key: string, value: string | string[]) {
    this.headers = this.headers.set(key, value);
  }

  protected headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });
  protected readonly apiUri: string;

  protected static readonly keyContentType = 'Content-Type';
  protected static readonly keyAcceptLanguage = 'Accept-Language';

  // TODO: (ED - 061619)  The generic type parameter really should be on the class, not the method.
  // On the method, it doesn't really type protect anything.

  // Public CRUD ops
  get<T>(): Observable<T> {
    return this.getRequest<T>('');
  }

  getDeleted<T>(): Observable<T> {
    return this.getRequest<T>('deleted');
  }

  getById<T>(id: string): Observable<T> {
    return this.getRequest<T>(id);
  }

  // Prefer shorter name to create
  add<T>(value: T): Observable<T> {
    return this.postRequest<T>('', value);
  }

  update<T>(id: string, patch: JsonPatch): Observable<T> {
    return this.patchRequest<T>(id, patch);
  }

  patch<T>(id: string, ids: string[]): Observable<T> {
    return this.updateRequest<T>(id, ids);
  }

  delete(id: string): Observable<boolean> {
    return this.deleteRequest<boolean>(id); // = Observable<any>
  }

  // For entities that support soft-delete
  restore<T>(id: string): Observable<T> {
    return this.getRequest<T>(`${id}/restore`);
  }

  // We can uncomment when this need
  // duplicate<T>(id: string): Observable<T> {
  //   return this.getRequest<T>(`${id}/duplicate`);
  // }

  // CRUD impl. (asynchrounous)
  protected getRequest<T>(requestTarget: string): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client
      .get<T>(requestTarget, { headers: this.getHeaders })
      .pipe(catchError((error) => this.handleError(requestTarget, error)));
  }
  protected postRequest<T>(requestTarget: string, value: any | undefined): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client
      .post<T>(requestTarget, value, { headers: this.getHeaders })
      .pipe(catchError((error) => this.handleError(requestTarget, error)));
  }
  protected postForm<T>(requestTarget: string, formData: FormData): Observable<T> {
    // Clear Content-Type so that multipart/form-data is used
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    return this.client.post<any>(this.getApiUri(requestTarget), formData, { headers: this.headers });
  }
  protected putRequest<T>(requestTarget: string, value: any | undefined): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client
      .put<T>(requestTarget, value, { headers: this.getHeaders })
      .pipe(catchError((error) => this.handleError(requestTarget, error)));
  }
  // requestTarget could just be entity's id
  // Must use JSON patch format: http://jsonpatch.com/
  protected patchRequest<T>(requestTarget: string, patch: JsonPatch): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    //console.log("patchRequest", requestTarget)
    return this.client
      .patch<T>(requestTarget, patch.items, { headers: this.getHeaders })
      .pipe(catchError((error) => this.handleError(requestTarget, error)));
  }

  protected updateRequest<T>(requestTarget: string, ids: string[]): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client
      .patch<T>(requestTarget, ids, { headers: this.getHeaders })
      .pipe(catchError((error) => this.handleError(requestTarget, error)));
  }

  protected deleteRequest<T>(requestTarget: string): Observable<T> {
    requestTarget = this.getApiUri(requestTarget);
    return this.client
      .delete<T>(requestTarget, { headers: this.getHeaders })
      .pipe(catchError((error) => this.handleError(requestTarget, error)));
  }

  private handleError(requestTarget: string, error: { status: number }): Observable<any> {
    return throwError(error);
  }
  // Helpers
  protected getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
export interface JsonPatchItem {
  op: string;
  path: string;
  value?: any;
  from?: string;
}


// Use other if bette. See http://jsonpatch.com/ for ref
export class JsonPatch {
  items: { op: string, path: string, value?: any, from?: string}[] = [];

  add(path: string, value: any) {
    this.checkPath(path);
    this.items.push({ op: 'add', path: this.checkPath(path), value: value });
  }

  // Callers make sure unique path
  replace(path: string, value: any) {
    this.items.push({ op: 'replace', path: this.checkPath(path), value: value });
  }

  remove(path: string) {
    this.items.push({ op: 'remove', path: this.checkPath(path) });
  }

  move(toPath: string, fromPath: string) {
    this.items.push({ op: 'move', from: this.checkPath(fromPath), path: this.checkPath(toPath) });
  }

  // TODO: More ops when needed

  getReplacePatchItemByFieldName(fieldName: string) {
    return this.items.find(item => item.op === "replace" && item.path == "/" + fieldName);
  }

  private checkPath(path: string): string {
    // allow dotted paths, convert to dots to slash
    path = path.replace(/\./g, '/');

    if (!path.startsWith('/')) {
      path = '/' + path;
    }

    return path;
  }
}

// Helper class to provide base stub for its children
export class CrudServiceStub {
  get() {
    return of([])
  }
  getDeleted() {
    return of([])
  }
  getById(id: string) {
    return of({ id: id})
  }
  add(item: any) {
    return of(item)
  }
  update(id: string, patch: JsonPatch) {
    return of({id: id})
  }
  patch(id: string, ids: string[]) {
    return of({ id: id})
  }
  delete(id: string) {
    return of(true)
  }
  restore(id: string) {
    return of({ id: id})
  }
}
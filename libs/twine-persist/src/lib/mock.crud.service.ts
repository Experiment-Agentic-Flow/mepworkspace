import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { CrudService, JsonPatch } from "./CrudService"
import { Guid } from 'guid-typescript';
 

// basic mock CRUD service - for use in unit tests
export class MockCrudService extends CrudService
{
  constructor()
  {
      super("", "", undefined);
  }

  get<T>(): Observable<T> {
    return of<T>(undefined);
  }

  getById<T>(id: string): Observable<T> {
    return of<T>(undefined);
  }

  add<T>(value: T): Observable<T> {
    const valueBack = {} as T;
    Object.assign(valueBack, value);

    valueBack["id"] = Guid.create().toString();

    return of<T>(valueBack);
  }

  update<T>(id: string, patch: JsonPatch): Observable<T> {
    return this.patchRequest(id, patch);
  }

  delete(id: string): Observable<boolean> {
    return this.deleteRequest<boolean>(id);
  }

  protected getRequest<T>(requestTarget: string): Observable<T> {
    return of<T>(undefined);
  }

  protected patchRequest<T>(requestTarget: string, patch: JsonPatch): Observable<T> {
      return of<T>(undefined);
  }

  protected deleteRequest<T>(requestTarget: string): Observable<T> {
      return of<T>(undefined);
    }
}

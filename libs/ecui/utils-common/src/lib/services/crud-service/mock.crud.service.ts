import { Observable, of, throwError } from 'rxjs';
import { CrudService } from './CrudService';
import { Guid } from 'guid-typescript';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

// basic mock CRUD service - for use in unit tests
export class MockCrudService extends CrudService {
  constructor() {
    super('', '', undefined);
  }

  // a way to simulate errors, set to tru and all calls will error out
  returnErrors = false;

  get<T>(): Observable<T> {
    if (this.returnErrors) {
      return throwError('get error');
    }

    return of<T>(undefined);
  }

  getById<T>(id: string): Observable<T> {
    if (this.returnErrors) {
      return throwError('getById error');
    }

    return of<T>(undefined);
  }

  add<T>(value: T): Observable<T> {
    if (this.returnErrors) {
      return throwError('add error');
    }

    const valueBack = {} as T;
    Object.assign(valueBack, value);

    valueBack['id'] = Guid.create().toString();

    return of<T>(valueBack);
  }

  update<T>(id: string, patch: JsonPatch): Observable<T> {
    if (this.returnErrors) {
      return throwError('update error');
    }

    return this.patchRequest(id, patch);
  }

  delete(id: string): Observable<boolean> {
    if (this.returnErrors) {
      return throwError('delete error');
    }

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

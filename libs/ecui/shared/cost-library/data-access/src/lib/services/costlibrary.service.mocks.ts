import { Observable, of, throwError } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { Guid } from 'guid-typescript';

// Basic mock for CostLibraryItemService, for use in unit tests.
// Only exposes the members its consumers actually use (add/update) plus an error-simulation switch.
export class MockCostLibraryItemService {
  // a way to simulate errors: set to true and all calls will error out
  returnErrors = false;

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

    return of<T>(undefined);
  }
}

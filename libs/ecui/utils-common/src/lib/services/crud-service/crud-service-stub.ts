import { of } from 'rxjs';
import { JsonPatch } from './json-patch';

// Helper class to provide base stub for its children
export class CrudServiceStub {
  get() {
    return of([]);
  }
  getDeleted() {
    return of([]);
  }
  getById(id: string) {
    return of({ id: id });
  }
  add(item: any) {
    return of(item);
  }
  update(id: string, patch: JsonPatch) {
    return of({ id: id });
  }
  patch(id: string, ids: string[]) {
    return of({ id: id });
  }
  delete(id: string) {
    return of(true);
  }
  restore(id: string) {
    return of({ id: id });
  }
}

import { of } from 'rxjs';
import { DatabaseService } from './databases.service';

export class DatabaseServiceStub {
  static provide() {
    return { provide: DatabaseService, useFactory: () => new DatabaseServiceStub() };
  }

  getRateTableDbs() {
    return of([]);
  }
}

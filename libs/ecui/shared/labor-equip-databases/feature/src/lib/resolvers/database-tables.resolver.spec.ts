import { TestBed } from '@angular/core/testing';

import { DatabaseTablesResolver } from './database-tables.resolver';

describe('DatabaseTablesResolverService', () => {
  let service: DatabaseTablesResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DatabaseTablesResolver);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

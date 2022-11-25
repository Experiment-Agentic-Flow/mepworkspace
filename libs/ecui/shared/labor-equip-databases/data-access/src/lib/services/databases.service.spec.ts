import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';

import { DatabaseService } from './databases.service';

describe('RatesTableService', () => {
  const configStub = {
    get laborEquipDatabasesURI() {
      return '';
    }
  } as LaborEquipDatabasesConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DatabaseService,
        { provide: LaborEquipDatabasesConfig, useFactory: () => configStub },
      ]
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(DatabaseService);
    expect(service).toBeTruthy();
  });
});

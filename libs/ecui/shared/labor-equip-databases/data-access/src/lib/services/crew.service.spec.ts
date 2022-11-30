import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';


import { CrewService } from './crew.service';

describe('CrewServiceService', () => {
  const configStub = {
    get laborEquipDatabasesURI() {
      return '';
    }
  } as LaborEquipDatabasesConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CrewService,
        { provide: LaborEquipDatabasesConfig, useFactory: () => configStub },
      ]
    });
  });  

  it('should be created', () => {
    const service = TestBed.inject(CrewService);
    expect(service).toBeTruthy();
  });

});

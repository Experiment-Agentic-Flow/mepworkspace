import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitSystemService } from './unitsystem.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(UnitSystemService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: TwinePersistConfigService, useValue: { unitURI: 'http://localhost:49791/units' } }]
    })
  );

  it('should be created', () => {
    const service: UnitSystemService = TestBed.get(UnitSystemService);
    expect(service).toBeTruthy();
  });
});

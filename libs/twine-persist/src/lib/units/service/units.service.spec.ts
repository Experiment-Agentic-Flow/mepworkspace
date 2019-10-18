import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from './units.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(UnitService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: TwinePersistConfigService, useValue: { unitURI: 'http://localhost:49791/units' } }]
    })
  );

  it('should be created', () => {
    const service: UnitService = TestBed.get(UnitService);
    expect(service).toBeTruthy();
  });
});

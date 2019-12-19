import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitTypeService } from './unittype.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe(UnitTypeService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: TwinePersistConfigService, useValue: { unitURI: 'http://localhost:49791/units' } }]
    })
  );

  it('should be created', () => {
    const service: UnitTypeService = TestBed.get(UnitTypeService);
    expect(service).toBeTruthy();
  });
});

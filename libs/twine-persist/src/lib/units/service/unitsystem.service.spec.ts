import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitSystemService } from './unitsystem.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';
import { of } from 'rxjs';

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

  it('should check getUnitSystems', () => {
    const service: UnitSystemService = TestBed.get(UnitSystemService);
    let unitSystems = [new UnitSystemDto('1', 'US Customery')];
    spyOn(service, 'getUnitSystems').and.returnValue(of(unitSystems));
    service.getUnitSystems().subscribe(result => {
      expect(result).toBe(unitSystems);
    })
  });
});

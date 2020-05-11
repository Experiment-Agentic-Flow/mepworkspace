import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitTypeService } from './unittype.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';
import { of } from 'rxjs';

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

  it('should check getUnitTypes', () => {
    const service: UnitTypeService = TestBed.get(UnitTypeService);
    let unitTypes = [new UnitTypeDto('1', 'Count')];
    spyOn(service, 'get').and.returnValue(of(unitTypes));
    service.getUnitTypes().subscribe(result => {
      expect(result).toBe(unitTypes);
    })
  });
});

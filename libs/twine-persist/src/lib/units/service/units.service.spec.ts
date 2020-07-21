import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from './units.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { UnitDto } from '../models/dto/unit-dto';
import { of } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';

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

  it('should check getUnits', () => {
    const service: UnitService = TestBed.get(UnitService);
    let units = [new UnitDto()];
    spyOn(service, 'getUnits').and.returnValue(of(units));
    service.getUnits().subscribe(result =>{
      expect(result).toBe(units);
    })
  });

  it('should check getUnitsAndMetadata', () => {
    const service: UnitService = TestBed.get(UnitService);
    const unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
    spyOn(service, 'getUnitsMetaData').and.returnValue(of(unitOfMeasureAndMetadata));
    service.getUnitsMetaData().subscribe(result =>{
      expect(result).toBe(unitOfMeasureAndMetadata);
    })
  });
});

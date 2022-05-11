import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from './units.service';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { of } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';

describe(UnitService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: UnitConfig, useValue: { unitURI: 'http://service/units' } }]
    })
  );

  it('should be created', () => {
    const service: UnitService = TestBed.inject(UnitService);
    expect(service).toBeTruthy();
  });

  it('should check getUnits', () => {
    const service: UnitService = TestBed.inject(UnitService);
    const units = [new UnitDto()];
    spyOn(service, 'getUnits').and.returnValue(of(units));
    // tslint:disable-next-line: deprecation
    service.getUnits().subscribe(result => {
      expect(result).toBe(units);
    });
  });

  it('should check getUnitsAndMetadata', () => {
    const service: UnitService = TestBed.inject(UnitService);
    const unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
    spyOn(service, 'getUnitsMetaData').and.returnValue(of(unitOfMeasureAndMetadata));
    // tslint:disable-next-line: deprecation
    service.getUnitsMetaData().subscribe(result => {
      expect(result).toBe(unitOfMeasureAndMetadata);
    });
  });
});

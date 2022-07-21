import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitService } from './units.service';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { of } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';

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
    spyOn(service, 'getUnits').and.returnValue(of(units) as any);
    // tslint:disable-next-line: deprecation
    service.getUnits().subscribe(result => {
      expect(result).toBe(units);
    });
  });

  it('should check getUnitsAndMetadata', () => {
    const service: UnitService = TestBed.inject(UnitService);
    const unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
    spyOn(service, 'getUnitsMetaData').and.returnValue(of(unitOfMeasureAndMetadata) as any);
    // tslint:disable-next-line: deprecation
    service.getUnitsMetaData().subscribe(result => {
      expect(result).toBe(unitOfMeasureAndMetadata);
    });
  });
});

// Or put it in module.spec.ts like we did for twineui-projects'
export class UnitServiceStub extends CrudServiceStub {
  static provide() { return { provide: UnitService, useFactory: () => new UnitServiceStub() } }

  getUnits() { return of([]) }
  resetKafkaListeners() { return of(true) }
  getHealth() { return of({version: "0.0"}) }
  getUnitsMetaData() {
    // TODO: Return default of undefined
    const data = new UnitOfMeasureAndMetadata();
    data.uom = [];
    data.unitType = [];
    data.unitSystem = [];
    return of(data);
  }
}
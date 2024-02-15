/*
TODO: Need to mock loadAndCopyToRepository callback properly in getUnits() to assign value for _repositoryByKey
import { TestBed } from '@angular/core/testing';
import { UnitRepository } from './unit-repository';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { UnitService } from './units.service';
import { of } from 'rxjs';
import { UnitDto } from '../models/dto/unit-dto';
import { UnitType as UnitTypeVM } from '../models/viewmodel/unittype';
import { UnitSystem as UnitSystemVM } from '../models/viewmodel/unitsystem';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';

describe(UnitRepository.name, () => {
  const unitServiceStub = <any>{
    getUnitsMetaData() {
      return of({ uom: [], unitType: [], unitSystem: [] });
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: UnitService, useFactory: () => unitServiceStub },
      ],
    })
  );

  it('should be created', () => {
    const repository: UnitRepository = TestBed.inject(UnitRepository);
    expect(repository).toBeTruthy();
  });

  it('should do unit conversion if both units are same definition', () => {
    const repository: UnitRepository = TestBed.inject(UnitRepository);

    const unitTypes: UnitTypeVM[] = [];
    let unitType = new UnitTypeVM();
    unitType.id = '1';
    unitType.typeName = 'Length';
    unitTypes.push(unitType);

    const unitSystems: UnitSystemVM[] = [];
    let unitSystem = new UnitSystemVM();
    unitSystem.id = '1';
    unitSystem.systemName = 'US Customary';
    unitSystems.push(unitSystem);

    let unitDtos: UnitDto[] = [];
    let unit = new UnitDto();
    unit = new UnitDto();
    unit.id = '1';
    unit.code = 'cm';
    unit.unitTypeId = '1';
    unit.unitSystemId = '1';
    unit.definition = 'Length';
    unit.aliasCodes = 'CM, Centimeter';
    unitDtos.push(unit);

    unit = new UnitDto();
    unit.id = '2';
    unit.code = 'ft';
    unit.unitTypeId = '1';
    unit.unitSystemId = '2';
    unit.definition = 'Length';
    unit.aliasCodes = 'FT, feet';
    unitDtos.push(unit);

    let result = UnitRepository.loadFromUnitsAndTypes(unitDtos, unitTypes, 'Length');
    expect(result).toBeDefined();

    const service: UnitService = TestBed.inject(UnitService);
    let unitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();
    unitOfMeasureAndMetadata.uom = unitDtos;
    unitOfMeasureAndMetadata.unitType = unitTypes;
    unitOfMeasureAndMetadata.unitSystem = unitSystems;
    let getUnitsMetaDataSpy = spyOn(service, 'getUnitsMetaData').and.returnValue(of(unitOfMeasureAndMetadata));
    repository.getUnits();

    expect(getUnitsMetaDataSpy).toHaveBeenCalled();

    const value = 10;
    const fromUnit = 'ft';
    const toUnit = 'cm';

    expect(repository.doUnitConversion(value, fromUnit, toUnit)).toBe(304.8);
  });
});
*/
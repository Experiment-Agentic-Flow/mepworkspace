import { TestBed } from '@angular/core/testing';
import { UnitRepository } from './unit-repository';
import { UnitService } from './units.service';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { UnitDto } from '../models/dto/unit-dto';
import { UnitTypeDto } from '../models/dto/unittype';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '../models/unit-with-code';

describe('UnitRepository', () => {
  let repository: UnitRepository;
  let unitServiceMock: jest.Mocked<UnitService>;
  let translocoServiceMock: jest.Mocked<TranslocoService>;

  const mockUnitTypes: UnitTypeDto[] = [
    { id: '1', typeName: 'Length', localizedTypeName: 'Length', iconName: 'ruler', dimensionLength: 1 },
    { id: '2', typeName: 'Area', localizedTypeName: 'Area', iconName: 'square', dimensionLength: 2 },
    { id: '3', typeName: 'Number', localizedTypeName: 'Number', iconName: 'number', dimensionLength: 0 },
  ] as UnitTypeDto[];

  // Improved mockUnitDtos based on actual UnitDto properties
  const mockUnitDtos = [
    {
      id: '1',
      code: 'ft',
      name: 'Feet',
      definition: 'Imperial unit of length',
      unitTypeId: '1',
      isDefault: true,
      isBaseUnit: true,
      unitSystemId: '1',
      unitSystemIndex: 0,
      convertMultiply: 1,
      convertDivide: 1,
      dimensionLength: 1,
    },
    {
      id: '2',
      code: 'm',
      name: 'Meters',
      definition: 'Metric unit of length',
      unitTypeId: '1',
      isDefault: false,
      isBaseUnit: false,
      unitSystemId: '2',
      unitSystemIndex: 0,
      defaultConversionUnitCode: 'ft',
      aliasCodes: 'meter,meters',
      convertMultiply: 0.3048,
      convertDivide: 1,
      dimensionLength: 1,
    },
    {
      id: '3',
      code: 'sqft',
      name: 'Square Feet',
      definition: 'Imperial unit of area',
      unitTypeId: '2',
      isDefault: true,
      isBaseUnit: true,
      unitSystemId: '1',
      unitSystemIndex: 0,
      dimensionLength: 2,
    },
    {
      id: '4',
      code: 'in',
      name: 'Inches',
      definition: 'Imperial unit of length (small)',
      unitTypeId: '1',
      isDefault: false,
      isDeleted: false,
      isBaseUnit: false,
      unitSystemId: '1',
      unitSystemIndex: 0,
      aliasCodes: 'inch,inches',
      dimensionLength: 1,
    },
  ] as UnitDto[];

  const mockUnitData: UnitOfMeasureAndMetadata = {
    uom: mockUnitDtos,
    unitSystem: [],
    unitType: mockUnitTypes,
  };

  beforeEach(() => {
    jest.resetAllMocks();

    unitServiceMock = {
      getUnitsMetaData: jest.fn().mockReturnValue(of(mockUnitData)),
    } as any;

    translocoServiceMock = {
      translate: jest
        .fn()
        .mockImplementation(<T = string>(key: string, params?: Record<string, any>, lang?: string): T => {
          if (key === 'units.unitType.number') {
            return 'Number' as unknown as T;
          }
          return key as unknown as T;
        }),
      selectTranslate: jest.fn(),
      langChanges$: of('en'),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        UnitRepository,
        { provide: UnitService, useValue: unitServiceMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
    });

    repository = TestBed.inject(UnitRepository);
  });

  describe('constructor', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(repository).toBeTruthy();
    });

    it('should initialize translation language', () => {
      expect(translocoServiceMock.translate).toHaveBeenCalledWith('units.unitType.number');
    });
  });

  describe('getBaseLengthUnit', () => {
    it('should provide base length unit', () => {
      expect(repository.getBaseLengthUnit()).toBe('ft');
    });
  });

  describe('getBaseAreaUnit', () => {
    it('should provide base area unit', () => {
      expect(repository.getBaseAreaUnit()).toBe('sqft');
    });
  });

  describe('getUnits', () => {
    it('should load units from service and populate repository when not yet initialized', (done) => {
      repository.getUnits().subscribe((units) => {
        expect(unitServiceMock.getUnitsMetaData).toHaveBeenCalledTimes(1);
        // ft(1) + m/meter/meters(3) + sqft(1) + in/inch/inches(3) + blank(1) = 9
        expect(units.length).toBe(9);
        expect(repository.repositoryCount).toBe(9);
        done();
      });
    });

    it('should return cached units without calling service when repository is already initialized', (done) => {
      repository.getUnits().subscribe((firstUnits) => {
        unitServiceMock.getUnitsMetaData.mockClear();

        repository.getUnits().subscribe((secondUnits) => {
          expect(unitServiceMock.getUnitsMetaData).not.toHaveBeenCalled();
          expect(secondUnits.length).toBe(firstUnits.length);
          done();
        });
      });
    });
  });

  describe('getByKey', () => {
    it('should return a unit with matching code and type metadata when looking up by primary code', (done) => {
      repository.getUnits().subscribe(() => {
        repository.getByKey('ft').subscribe((unit) => {
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('ft');
          expect(unit.unitBase.unitTypeDisplayName).toBe('Length');
          expect(unit.unitBase.convertMultiply).toBe(1);
          expect(unit.unitBase.convertDivide).toBe(1);
          done();
        });
      });
    });

    it('should return a unit with alias code and shared unitBase when looking up by alias', (done) => {
      repository.getUnits().subscribe(() => {
        repository.getByKey('inch').subscribe((unit) => {
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('inch');
          expect(unit.unitBase.unitTypeDisplayName).toBe('Length');
          expect(unit.unitBase).toBe(repository.getRepositoryByKey().getByKey('in').unitBase);
          done();
        });
      });
    });

    it('should return a blank unit with Number type display name when looking up empty code', (done) => {
      repository.getUnits().subscribe(() => {
        repository.getByKey('').subscribe((unit) => {
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('');
          expect(unit.unitBase.unitTypeDisplayName).toBe('Number');
          done();
        });
      });
    });
  });

  describe('doUnitConversion', () => {
    it('should convert from feet to meters and return correct value when units are compatible', (done) => {
      repository.getUnits().subscribe(() => {
        const result = repository.doUnitConversion(10, 'ft', 'm');
        expect(result).toBeCloseTo(32.808, 3);
        done();
      });
    });

    it('should return the original value when source and target units are the same', (done) => {
      repository.getUnits().subscribe(() => {
        const result = repository.doUnitConversion(10, 'ft', 'ft');
        expect(result).toBe(10);
        done();
      });
    });

    it('should return undefined when conversion between incompatible unit types is attempted', (done) => {
      repository.getUnits().subscribe(() => {
        const result = repository.doUnitConversion(10, 'ft', 'sqft');
        expect(result).toBeUndefined();
        done();
      });
    });
  });

  describe('createUnitRepositoryByKey', () => {
    it('should create a repository including blank unit and alias entries when built from units and types', () => {
      const repo = UnitRepository.createUnitRepositoryByKey(mockUnitDtos, mockUnitTypes, 'Number');
      expect(repo).toBeInstanceOf(RepositoryByKey);
      // 4 primary codes + 2 alias entries (meter,meters) + 2 alias entries (inch,inches) + 1 blank = 9
      expect(repo.length).toBeGreaterThan(mockUnitDtos.length);
      expect(repo.getByKey('ft')).toBeTruthy();
      expect(repo.getByKey('')).toBeTruthy();
      expect(repo.getByKey('').unitBase.unitTypeDisplayName).toBe('Number');
    });

    it('should register alias entries sharing the same unitBase as the primary code when alias codes are present', () => {
      const repo = UnitRepository.createUnitRepositoryByKey(mockUnitDtos, mockUnitTypes);
      expect(repo.getByKey('inch')).toBeTruthy();
      expect(repo.getByKey('inches')).toBeTruthy();
      expect(repo.getByKey('inch').unitBase).toBe(repo.getByKey('in').unitBase);
      expect(repo.getByKey('meter').unitBase).toBe(repo.getByKey('m').unitBase);
    });
  });

  describe('doUnitConversion (static)', () => {
    it('should convert from feet to meters and return correct value when units are compatible', (done) => {
      repository.getUnits().subscribe(() => {
        const unitFoot = repository.getRepositoryByKey().getByKey('ft');
        const unitMeter = repository.getRepositoryByKey().getByKey('m');
        const result = UnitRepository.doUnitConversion(10, unitFoot, unitMeter);
        expect(result).toBeCloseTo(32.808, 3);
        done();
      });
    });

    it('should return the original value when source and target unit references are the same', (done) => {
      repository.getUnits().subscribe(() => {
        const unitFoot = repository.getRepositoryByKey().getByKey('ft');
        const result = UnitRepository.doUnitConversion(10, unitFoot, unitFoot);
        expect(result).toBe(10);
        done();
      });
    });

    it('should return undefined when conversion between incompatible unit types is attempted', (done) => {
      repository.getUnits().subscribe(() => {
        const unitFoot = repository.getRepositoryByKey().getByKey('ft');
        const unitSqFt = repository.getRepositoryByKey().getByKey('sqft');
        const result = UnitRepository.doUnitConversion(10, unitFoot, unitSqFt);
        expect(result).toBeUndefined();
        done();
      });
    });
  });

  describe('reset', () => {
    it('should clear the repository and return true when repository was initialized', (done) => {
      repository.getUnits().subscribe(() => {
        const countBefore = repository.repositoryCount;
        expect(countBefore).toBeGreaterThan(0);

        const resetResult = repository.reset();
        expect(resetResult).toBe(true);
        expect(repository.repositoryCount).toBe(0);
        done();
      });
    });

    it('should return false and leave count at zero when repository was not yet initialized', () => {
      const resetResult = repository.reset();
      expect(resetResult).toBe(false);
      expect(repository.repositoryCount).toBe(0);
    });
  });
});

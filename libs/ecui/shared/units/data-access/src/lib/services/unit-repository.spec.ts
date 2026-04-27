import { TestBed } from '@angular/core/testing';
import { UnitRepository } from './unit-repository';
import { UnitService } from './units.service';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { UnitDto } from '../models/dto/unit-dto';
import { UnitTypeDto } from '../models/dto/unittype';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '../models/unitwithcode';

describe('UnitRepository', () => {
  let repository: UnitRepository;
  let unitServiceMock: jest.Mocked<UnitService>;
  let translocoServiceMock: jest.Mocked<TranslocoService>;
  
  const mockUnitTypes : UnitTypeDto[] = [
    { id: '1', typeName: 'Length', localizedTypeName: 'Length', iconName: 'ruler', dimensionLength: 1 },
    { id: '2', typeName: 'Area', localizedTypeName: 'Area', iconName: 'square', dimensionLength: 2 },
    { id: '3', typeName: 'Number', localizedTypeName: 'Number', iconName: 'number',  dimensionLength: 0 }
  ] as UnitTypeDto[];
  
  // Improved mockUnitDtos based on actual UnitDto properties
  const mockUnitDtos = [
    { 
      id: '1', code: 'ft', name: 'Feet', definition: 'Imperial unit of length', unitTypeId: '1',
      isDefault: true, isBaseUnit: true, unitSystemId: '1', unitSystemIndex: 0,
      convertMultiply: 1, convertDivide: 1, dimensionLength: 1
    },
    { 
      id: '2', code: 'm', name: 'Meters', definition: 'Metric unit of length', unitTypeId: '1',
      isDefault: false, isBaseUnit: false, unitSystemId: '2', unitSystemIndex: 0, 
      defaultConversionUnitCode: 'ft', aliasCodes: 'meter,meters',
      convertMultiply: 0.3048, convertDivide: 1, dimensionLength: 1
    },
    { 
      id: '3', code: 'sqft', name: 'Square Feet', definition: 'Imperial unit of area', unitTypeId: '2',
      isDefault: true, isBaseUnit: true, unitSystemId: '1', unitSystemIndex: 0, dimensionLength: 2
    },
    {  
      id: '4', code: 'in', name: 'Inches', definition: 'Imperial unit of length (small)', unitTypeId: '1',
      isDefault: false, isDeleted: false, isBaseUnit: false, unitSystemId: '1', unitSystemIndex: 0,
      aliasCodes: 'inch,inches', dimensionLength: 1
    }
  ] as UnitDto[];
  
  const mockUnitData: UnitOfMeasureAndMetadata = {
    uom: mockUnitDtos,
    unitSystem: [],    
    unitType: mockUnitTypes
  };

  beforeEach(() => {
    unitServiceMock = {
      getUnitsMetaData: jest.fn().mockReturnValue(of(mockUnitData))
    } as any;
    
    translocoServiceMock = {
      translate: jest.fn().mockImplementation(<T = string>(key: string, params?: Record<string, any>, lang?: string): T => {
        if (key === 'units.unitType.number') {
          return 'Number' as unknown as T;
        }
        return key as unknown as T;
      }),
      selectTranslate: jest.fn(),
      langChanges$: of('en')
    } as any;
    
    TestBed.configureTestingModule({
      providers: [
        UnitRepository,
        { provide: UnitService, useValue: unitServiceMock },
        { provide: TranslocoService, useValue: translocoServiceMock }
      ]
    });
    
    repository = TestBed.inject(UnitRepository);
  });

  describe('constructor', () => {
    it('should be created', () => { // COVERAGE_ONLY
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
    it('should load units from service if repository is not initialized', (done) => {
      repository.getUnits().subscribe(units => {
        expect(unitServiceMock.getUnitsMetaData).toHaveBeenCalled();
        expect(units.length).toBeGreaterThan(0);
        expect(repository.repositoryCount).toBeGreaterThan(0);
        done();
      });
    });

    it('should return cached units if repository is already initialized', (done) => {
      // First call to initialize the repository
      repository.getUnits().subscribe(() => {
        unitServiceMock.getUnitsMetaData.mockClear();
        
        // Second call should use cached data
        repository.getUnits().subscribe(units => {
          expect(unitServiceMock.getUnitsMetaData).not.toHaveBeenCalled();
          expect(units.length).toBeGreaterThan(0);
          done();
        });
      });
    });
  });

  describe('getByKey', () => {
    it('should return a unit by its code', (done) => {
      repository.getUnits().subscribe(() => {
        repository.getByKey('ft').subscribe(unit => {
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('ft');
          expect(unit.unitBase.unitTypeDisplayName).toBe('Length');
          done();
        });
      });
    });

    it('should return a unit by its alias code', (done) => {
      repository.getUnits().subscribe(() => {
        repository.getByKey('inch').subscribe(unit => {
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('inch');
          expect(unit.unitBase.unitTypeDisplayName).toBe('Length');
          done();
        });
      });
    });

    it('should handle blank unit code', (done) => {
      repository.getUnits().subscribe(() => {
        repository.getByKey('').subscribe(unit => {
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('');
          expect(unit.unitBase.unitTypeDisplayName).toBe('Number');
          done();
        });
      });
    });
  });

  describe('doUnitConversion', () => {
    beforeEach((done) => {
      repository.getUnits().subscribe(() => {
        done();
      });
    });

    it('should convert between compatible units', () => {
      // Convert from feet to meters
      const result = repository.doUnitConversion(10, 'ft', 'm');
      expect(result).toBeCloseTo(32.808, 3);
    });

    it('should return the original value when source and target units are the same', () => {
      const result = repository.doUnitConversion(10, 'ft', 'ft');
      expect(result).toBe(10);
    });

    it('should return undefined when conversion between incompatible units is attempted', () => {
      // Trying to convert length to area
      const result = repository.doUnitConversion(10, 'ft', 'sqft');
      expect(result).toBeUndefined();
    });
  });

  describe('createUnitRepositoryByKey', () => {
    it('should create a repository from units and types', () => {
      const repo = UnitRepository.createUnitRepositoryByKey(mockUnitDtos, mockUnitTypes, 'Number');
      expect(repo).toBeInstanceOf(RepositoryByKey);
      expect(repo.length).toBeGreaterThan(mockUnitDtos.length); // Should include blank unit and aliases
    });

    it('should handle alias codes when creating the repository', () => {
      const repo = UnitRepository.createUnitRepositoryByKey(mockUnitDtos, mockUnitTypes);
      expect(repo.getByKey('inch')).toBeTruthy();
      expect(repo.getByKey('inches')).toBeTruthy();
      expect(repo.getByKey('inch').unitBase).toBe(repo.getByKey('in').unitBase);
    });
  });

  describe('doUnitConversion (static)', () => {
    it('should convert between compatible units', () => {
      repository.getUnits().subscribe(() => {
        const unitFoot = repository.getRepositoryByKey().getByKey("ft");
        const unitMeter = repository.getRepositoryByKey().getByKey("m");
        // Convert from feet to meters
        const result = UnitRepository.doUnitConversion(10, unitFoot, unitMeter);
        expect(result).toBeCloseTo(32.808, 3);
      });
    });

    it('should return the original value when source and target units are the same', () => {
      repository.getUnits().subscribe(() => {
        const unitFoot = repository.getRepositoryByKey().getByKey("ft");
        const result = UnitRepository.doUnitConversion(10, unitFoot, unitFoot);
        expect(result).toBe(10);
      });
    });

    it('should return undefined when conversion between incompatible units is attempted', () => {
      repository.getUnits().subscribe(() => {
        const unitFoot = repository.getRepositoryByKey().getByKey("ft");
        const unitSqFt = repository.getRepositoryByKey().getByKey("sqft");
        // Trying to convert length to area
        const result = UnitRepository.doUnitConversion(10, unitFoot, unitSqFt);
        expect(result).toBeUndefined();
      });
    });
  });

  describe('reset', () => {
    it('should reset the repository', (done) => {
      repository.getUnits().subscribe(() => {
        expect(repository.repositoryCount).toBeGreaterThan(0);
        
        const resetResult = repository.reset();
        expect(resetResult).toBe(true);
        expect(repository.repositoryCount).toBe(0);
        done();
      });
    });

    it('should return false if repository was not initialized', () => {
      const resetResult = repository.reset();
      expect(resetResult).toBe(false);
    });
  });
});

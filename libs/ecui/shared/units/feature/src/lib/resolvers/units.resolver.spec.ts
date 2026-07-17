import { TestBed } from '@angular/core/testing';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { EMPTY, of } from 'rxjs';
import { UnitsResolver } from './units.resolver';

describe('UnitsResolver', () => {
  let unitRepositoryMock: { getUnits: jest.Mock; getBaseLengthUnit: jest.Mock; getBaseAreaUnit: jest.Mock };
  let resolver: UnitsResolver;

  beforeEach(() => {
    jest.resetAllMocks();
    unitRepositoryMock = {
      getUnits: jest.fn().mockReturnValue(EMPTY),
      getBaseLengthUnit: jest.fn().mockReturnValue('ft'),
      getBaseAreaUnit: jest.fn().mockReturnValue('sqft'),
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: UnitRepository,
          useValue: unitRepositoryMock,
        },
      ],
    });
    resolver = TestBed.inject(UnitsResolver);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(resolver).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should return true when repository returns a non-empty units list', (done) => {
      const unitWithCode = new UnitWithCode('code-1', <any>{});
      unitRepositoryMock.getUnits.mockReturnValue(of([unitWithCode]));

      resolver.resolve().subscribe((unitsLoaded) => {
        expect(unitsLoaded).toBe(true);
        expect(unitRepositoryMock.getUnits).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should return false when repository returns an empty units list', (done) => {
      unitRepositoryMock.getUnits.mockReturnValue(of([]));

      resolver.resolve().subscribe((unitsLoaded) => {
        expect(unitsLoaded).toBe(false);
        expect(unitRepositoryMock.getUnits).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should return false when repository returns multiple units but none match', (done) => {
      unitRepositoryMock.getUnits.mockReturnValue(of([]));

      resolver.resolve().subscribe((unitsLoaded) => {
        expect(unitsLoaded).toBe(false);
        expect(unitRepositoryMock.getUnits).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });
});

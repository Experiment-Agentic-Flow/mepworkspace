import { TestBed } from '@angular/core/testing';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { of } from 'rxjs';
import { UnitsResolver } from './units.resolver';

describe('UnitsResolver', () => {
  let resolver: UnitsResolver;

  beforeEach(() => {
    const unitRepositoryStub = <any>{
      getUnits: () => {
        return of([]);
      },
      getBaseLengthUnit: () => {
        return 'ft';
      },
      getBaseAreaUnit: () => {
        return 'sqft';
      },
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: UnitRepository,
          useValue: unitRepositoryStub,
        },
      ],
    });
    resolver = TestBed.inject(UnitsResolver);
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(resolver).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should return true if unit are loaded', (done) => {
      const unitWithCode = new UnitWithCode('code-1', <any>{});
      jest.spyOn(resolver.unitRepository, 'getUnits').mockReturnValue(of([unitWithCode]));

      resolver.resolve().subscribe((unitsLoaded) => {
        expect(unitsLoaded).toBeTruthy();
        done();
      });
    });

    it('should return false if unit are not loaded', (done) => {
      jest.spyOn(resolver.unitRepository, 'getUnits').mockReturnValue(of([]));

      resolver.resolve().subscribe((unitsLoaded) => {
        expect(unitsLoaded).toBeFalsy();
        done();
      });
    });

    it('should return false if getUnits() function is undefined', (done) => {
      resolver.resolve().subscribe((unitsLoaded) => {
        expect(unitsLoaded).toBeFalsy();
        done();
      });
    });
  });
});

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
        return "ft";
      },
      getBaseAreaUnit: () => { 
        return "sqft";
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

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should return true if unit are loaded', (done) => {
    let unitWithCode = new UnitWithCode('code-1', <any>{});
    spyOn(resolver.unitRepository, 'getUnits').and.returnValue(of([unitWithCode]));

    resolver.resolve().subscribe((unitsLoaded) => {
      expect(unitsLoaded).toBeTruthy();
      done();
    });
  });

  it('should return false if unit are not loaded', (done) => {
    spyOn(resolver.unitRepository, 'getUnits').and.returnValue(of([]));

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

import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitSystemService } from './unitsystem.service';
import { UnitSystemDto, UnitSystemIndex } from '../models/dto/unitsystem';

import { of } from 'rxjs';
import { UnitConfig } from '../config/unit.config';

describe(UnitSystemService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: UnitConfig, useValue: { unitURI: 'http://service/units' } }]
    })
  );

  it('should be created', () => {
    const service: UnitSystemService = TestBed.inject(UnitSystemService);
    expect(service).toBeTruthy();
  });

  it('should check getUnitSystems', () => {
    const service: UnitSystemService = TestBed.inject(UnitSystemService);
    const unitSystems = [new UnitSystemDto('1', 'US Customary')];
    spyOn(service, 'getUnitSystems').and.returnValue(of(unitSystems) as any);
    service.getUnitSystems().subscribe(result => {
      expect(result).toBe(unitSystems);
    });
  });

  it('should UnitSystems name vs index', () => {
    const service: UnitSystemService = TestBed.inject(UnitSystemService);
    const unitSystems = [new UnitSystemDto('1', 'US Customary'), new UnitSystemDto('2', 'Metric'), new UnitSystemDto('3', 'None')];
    expect(unitSystems[0].systemIndex).toBe(UnitSystemIndex.USCustomary);
    expect(unitSystems[1].systemIndex).toBe(UnitSystemIndex.Metric);
    expect(unitSystems[2].systemIndex).toBe(UnitSystemIndex.None);
  });

});

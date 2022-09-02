import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { UnitTypeService } from './unittype.service';
import { UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { of } from 'rxjs';
import { UnitConfig } from '../config/unit.config';

describe(UnitTypeService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [{ provide: UnitConfig, useValue: { unitURI: 'http://service/units' } }]
    })
  );

  it('should be created', () => {
    const service: UnitTypeService = TestBed.inject(UnitTypeService);
    expect(service).toBeTruthy();
  });

  it('should check getUnitTypes', () => {
    const service: UnitTypeService = TestBed.inject(UnitTypeService);
    const unitTypes = [new UnitTypeDto('1', 'Count')];
    spyOn(service, 'get').and.returnValue(of(unitTypes) as any);
    // tslint:disable-next-line: deprecation
    service.getUnitTypes().subscribe(result => {
      expect(result).toBe(unitTypes);
    });
  });
});

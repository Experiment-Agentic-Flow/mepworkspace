import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffAssembliesDataAccessModule } from './hcui-takeoff-assemblies-data-access.module';

describe('HcuiTakeoffAssembliesDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffAssembliesDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffAssembliesDataAccessModule).toBeDefined();
  });
});

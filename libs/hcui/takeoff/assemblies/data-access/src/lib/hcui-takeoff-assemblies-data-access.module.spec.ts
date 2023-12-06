import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTakeoffAssembliesDataAccessModule } from './hcui-takeoff-assemblies-data-access.module';

describe('HcuiTakeoffAssembliesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffAssembliesDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffAssembliesDataAccessModule).toBeDefined();
  });
});

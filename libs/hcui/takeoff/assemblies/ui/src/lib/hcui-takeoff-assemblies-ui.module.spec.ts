import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffAssembliesUiModule } from './hcui-takeoff-assemblies-ui.module';

describe('HcuiTakeoffAssembliesUiModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiTakeoffAssembliesUiModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiTakeoffAssembliesUiModule).toBeDefined();
  });
});

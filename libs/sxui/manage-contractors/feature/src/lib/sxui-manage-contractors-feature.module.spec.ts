import { TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiManageContractorsFeatureModule } from './sxui-manage-contractors-feature.module';


describe('SxuiManageContractorsFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SxuiManageContractorsFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(SxuiManageContractorsFeatureModule).toBeDefined();
  });
});

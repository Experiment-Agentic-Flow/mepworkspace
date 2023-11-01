import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingAutoRenameFeatureModule } from './shared-estimating-auto-rename-feature.module';

describe('SharedEstimatingAutoRenameFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingAutoRenameFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingAutoRenameFeatureModule).toBeDefined();
  });
});

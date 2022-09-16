import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedUserSettingsModelModule } from './shared-user-settings-model.module';

describe('SharedUserSettingsModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedUserSettingsModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedUserSettingsModelModule).toBeDefined();
  });
});

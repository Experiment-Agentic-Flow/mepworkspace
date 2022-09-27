import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedCanvasUserSettingsModelModule } from './shared-user-settings-model.module';

describe('SharedCanvasUserSettingsModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedCanvasUserSettingsModelModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(SharedCanvasUserSettingsModelModule).toBeDefined();
  });
});

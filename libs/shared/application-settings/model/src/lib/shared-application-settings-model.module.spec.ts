import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedApplicationSettingsModelModule } from './shared-application-settings-model.module';

describe('SharedApplicationSettingsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedApplicationSettingsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedApplicationSettingsModelModule).toBeDefined();
  });
});

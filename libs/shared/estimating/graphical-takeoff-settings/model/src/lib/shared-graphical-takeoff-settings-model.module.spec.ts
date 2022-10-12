import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedGraphicalTakeoffSettingsModelModule } from './shared-graphical-takeoff-settings-model.module';

describe('SharedGraphicalTakeoffSettingsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedGraphicalTakeoffSettingsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedGraphicalTakeoffSettingsModelModule).toBeDefined();
  });
});

import { TestBed, waitForAsync } from '@angular/core/testing';
import { QuickAddsAssistantUploadsFeatureModule } from './quick-adds-assistant-uploads-feature.module';

describe('QuickAddsAssistantUploadsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [QuickAddsAssistantUploadsFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(QuickAddsAssistantUploadsFeatureModule).toBeDefined();
  });
});

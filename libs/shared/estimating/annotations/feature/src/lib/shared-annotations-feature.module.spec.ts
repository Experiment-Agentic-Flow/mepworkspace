import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedAnnotationsFeatureModule } from './shared-annotations-feature.module';

describe('SharedAnnotationsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedAnnotationsFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedAnnotationsFeatureModule).toBeDefined();
  });
});

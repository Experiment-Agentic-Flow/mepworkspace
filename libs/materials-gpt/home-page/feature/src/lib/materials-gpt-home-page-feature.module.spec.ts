import { TestBed, waitForAsync } from '@angular/core/testing';
import { MaterialsGptHomePageFeatureModule } from './materials-gpt-home-page-feature.module';

describe('MaterialsGptHomePageFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [MaterialsGptHomePageFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(MaterialsGptHomePageFeatureModule).toBeDefined();
  });
});

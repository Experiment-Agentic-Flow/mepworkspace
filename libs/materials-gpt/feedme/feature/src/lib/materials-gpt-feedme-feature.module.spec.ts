import { TestBed, waitForAsync } from '@angular/core/testing';
import { MaterialsGptFeedmeFeatureModule } from './materials-gpt-feedme-feature.module';

describe('MaterialsGptFeedmeFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [MaterialsGptFeedmeFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(MaterialsGptFeedmeFeatureModule).toBeDefined();
  });
});

import { async, TestBed } from '@angular/core/testing';
import { SharedEstimatingFavoriteListsFeatureModule } from './shared-estimating-favorite-lists-feature.module';

describe('SharedEstimatingFavoriteListsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingFavoriteListsFeatureModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingFavoriteListsFeatureModule).toBeDefined();
  });
});

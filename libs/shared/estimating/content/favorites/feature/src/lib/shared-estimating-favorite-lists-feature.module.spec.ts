import { TestBed } from '@angular/core/testing';
import { SharedEstimatingFavoriteListsFeatureModule } from './shared-estimating-favorite-lists-feature.module';

describe('SharedEstimatingFavoriteListsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingFavoriteListsFeatureModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(SharedEstimatingFavoriteListsFeatureModule).toBeDefined();
  });
});

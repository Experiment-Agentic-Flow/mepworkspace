import { TestBed } from '@angular/core/testing';
import { estimateTakeoffRoutes, HcuiTakeoffEstimateFeatureModule } from './hcui-takeoff-estimate-feature.module';
import { RouterTestingModule } from '@angular/router/testing';
import { FeatureFlagGuard } from '@hcworkspace/shared/legacy/utils-common';

describe('HcuiTakeoffEstimateFeatureModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffEstimateFeatureModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffEstimateFeatureModule).toBeDefined();
  });

  ['favorites', 'favorite', 'search', 'audit-trail', 'assemblies', 'custom-item', 'hvac'].forEach((path) => {
    it(`${path} path should NOT have a breadcrumb`, () => {
      const menuType = {
        estimates: 'Estimates',
      };
      const routes = estimateTakeoffRoutes(menuType)[0].children;
      const route = routes.find((route) => route.path === path);
      expect(route.data.breadcrumb.skip).toEqual(true);
    });
  });

  describe('Favorite Takeoff', () => {
    it('should guard against routing directly to favorite takeoff when the feature flag is not set', () => {
      const routes = estimateTakeoffRoutes({ estimates: ''})[0].children;
      const favoriteTakeoffRoute = routes.find((route) => route.path === 'favorite');


      expect(favoriteTakeoffRoute.canActivate).toEqual([FeatureFlagGuard]);
      expect(favoriteTakeoffRoute.data.featureFlagGuard.name).toEqual('TruEst_RefactorFavoriteTakeoff');
    });
  });
});

import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffFavoritesFeatureModule, featureRoutes } from './hcui-takeoff-favorites-feature.module';

describe('HcuiTakeoffFavoritesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffFavoritesFeatureModule],
    }).compileComponents();
  }));

  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiTakeoffFavoritesFeatureModule).toBeDefined();
  });

  it(`favorite-takeoff path should NOT have a breadcrumb`, () => {
    const routes = featureRoutes;
    const route = routes.find((route) => route.path === 'favorite-takeoff');
    expect(route.data.breadcrumb.skip).toEqual(true);
  });
});

import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffLibraryFeatureModule, takeoffLibraryFeatureRoutes } from './hcui-takeoff-library-feature.module';

describe('HcuiTakeoffLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffLibraryFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffLibraryFeatureModule).toBeDefined();
  });
  
  it(`library-takeoff path should NOT have a breadcrumb`, () => {
    const routes = takeoffLibraryFeatureRoutes;
    const route = routes.find((route) => route.path === 'library-takeoff');
    expect(route.data.breadcrumb.skip).toEqual(true);
  });
});

import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffAssembliesFeatureModule, takeoffAssemblyTakeoffFeatureRoutes } from './hcui-takeoff-assemblies-feature.module';

describe('HcuiTakeoffAssembliesFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiTakeoffAssembliesFeatureModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiTakeoffAssembliesFeatureModule).toBeDefined();
  });

  it(`assemblytakeoff path should NOT have a breadcrumb`, () => {
    const routes = takeoffAssemblyTakeoffFeatureRoutes;
    const route = routes.find((route) => route.path === 'assemblytakeoff');
    expect(route.data.breadcrumb.skip).toEqual(true);
  });
});

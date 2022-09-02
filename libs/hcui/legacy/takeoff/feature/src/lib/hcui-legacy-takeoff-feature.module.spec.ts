import { HcuiLegacyTakeoffFeatureModule } from './hcui-legacy-takeoff-feature.module';

describe('HcuiLegacyTakeoffFeatureModule', () => {
  let takeoffModule: HcuiLegacyTakeoffFeatureModule;

  beforeEach(() => {
    takeoffModule = new HcuiLegacyTakeoffFeatureModule();
  });

  it('should create an instance', () => {
    expect(takeoffModule).toBeTruthy();
  });
});

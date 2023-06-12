import { async, TestBed } from '@angular/core/testing';
import { ElectricaldomainControlpanelFeatureModule } from './electricaldomain-controlpanel-feature.module';

describe('ElectricaldomainControlpanelFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainControlpanelFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainControlpanelFeatureModule).toBeDefined();
  });
});

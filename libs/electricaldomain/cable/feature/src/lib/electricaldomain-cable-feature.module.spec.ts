import { async, TestBed } from '@angular/core/testing';
import { ElectricaldomainCableFeatureModule } from './electricaldomain-cable-feature.module';

describe('ElectricaldomainCableFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainCableFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainCableFeatureModule).toBeDefined();
  });
});

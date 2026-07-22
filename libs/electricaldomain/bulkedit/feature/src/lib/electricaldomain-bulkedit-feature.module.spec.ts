import { TestBed } from '@angular/core/testing';
import { ElectricaldomainBulkEditFeatureModule } from './electricaldomain-bulkedit-feature.module';

describe('ElectricaldomainBulkEditFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ElectricaldomainBulkEditFeatureModule],
    }).compileComponents();
  });

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainBulkEditFeatureModule).toBeDefined();
  });
});

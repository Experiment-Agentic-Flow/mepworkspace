import { TestBed } from '@angular/core/testing';
import { ElectricaldomainCableDataAccessModule } from './electricaldomain-cable-data-access.module';

describe('ElectricaldomainCableDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ElectricaldomainCableDataAccessModule],
    }).compileComponents();
  });

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainBulkEditDataAccessModule).toBeDefined();
  });
});

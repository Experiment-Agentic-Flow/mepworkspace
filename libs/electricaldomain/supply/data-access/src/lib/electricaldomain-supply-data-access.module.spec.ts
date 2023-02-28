import { async, TestBed } from '@angular/core/testing';
import { ElectricaldomainSupplyDataAccessModule } from './electricaldomain-supply-data-access.module';

describe('ElectricaldomainSupplyDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainSupplyDataAccessModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainSupplyDataAccessModule).toBeDefined();
  });
});

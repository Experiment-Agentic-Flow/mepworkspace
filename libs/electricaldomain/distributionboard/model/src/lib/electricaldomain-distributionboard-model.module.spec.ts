import { async, TestBed } from '@angular/core/testing';
import { ElectricaldomainDistributionboardModelModule } from './electricaldomain-distributionboard-model.module';

describe('ElectricaldomainDistributionboardModelModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainDistributionboardModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainDistributionboardModelModule).toBeDefined();
  });
});

import { async, TestBed } from '@angular/core/testing';
import { ElectricaldomainCableModelModule } from './electricaldomain-cable-model.module';

describe('ElectricaldomainCableModelModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainCableModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainCableModelModule).toBeDefined();
  });
});

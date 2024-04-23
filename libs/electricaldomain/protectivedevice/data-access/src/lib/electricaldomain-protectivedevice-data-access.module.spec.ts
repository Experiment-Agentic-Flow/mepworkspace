import { async, TestBed } from '@angular/core/testing';
import { ElectricaldomainProtectivedeviceDataAccessModule } from './electricaldomain-protectivedevice-data-access.module';

describe('ElectricaldomainProtectivedeviceDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ElectricaldomainProtectivedeviceDataAccessModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(ElectricaldomainProtectivedeviceDataAccessModule).toBeDefined();

  });
});
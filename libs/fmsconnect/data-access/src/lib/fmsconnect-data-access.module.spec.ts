import { async, TestBed } from '@angular/core/testing';
import { FmsconnectDataAccessModule } from './fmsconnect-data-access.module';

describe('FmsconnectDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FmsconnectDataAccessModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(FmsconnectDataAccessModule).toBeDefined();
  });
});

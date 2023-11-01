import { async, TestBed } from '@angular/core/testing';
import { SharedEstimatingGraphicalTakeoffModelModule } from './shared-estimating-graphical-takeoff-model.module';

describe('SharedEstimatingGraphicalTakeoffModelModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingGraphicalTakeoffModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SharedEstimatingGraphicalTakeoffModelModule).toBeDefined();
  });
});

import { async, TestBed } from '@angular/core/testing';
import { LivecountModelsModelModule } from './livecount-models-model.module';

describe('LivecountModelsModelModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [LivecountModelsModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(LivecountModelsModelModule).toBeDefined();
  });
});

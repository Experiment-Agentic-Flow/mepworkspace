import { async, TestBed } from '@angular/core/testing';
import { TwineEstimatingModule } from './twine-estimating.module';

describe(TwineEstimatingModule.name, () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineEstimatingModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineEstimatingModule).toBeDefined();
  });
});

import { async, TestBed } from '@angular/core/testing';
import { TwineEstimateModule } from './twine-estimate.module';
import { RouterTestingModule } from '@angular/router/testing';

describe('TwineEstimateModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TwineEstimateModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineEstimateModule).toBeDefined();
  });
});

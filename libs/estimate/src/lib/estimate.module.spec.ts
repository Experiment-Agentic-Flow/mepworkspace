import { async, TestBed } from '@angular/core/testing';
import { EstimateModule } from './estimate.module';

describe('EstimateModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EstimateModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EstimateModule).toBeDefined();
  });
});

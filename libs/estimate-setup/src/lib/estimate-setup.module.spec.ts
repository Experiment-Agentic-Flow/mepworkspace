import { async, TestBed } from '@angular/core/testing';
import { EstimateSetupModule } from './estimate-setup.module';

describe('EstimateSetupModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EstimateSetupModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EstimateSetupModule).toBeDefined();
  });
});

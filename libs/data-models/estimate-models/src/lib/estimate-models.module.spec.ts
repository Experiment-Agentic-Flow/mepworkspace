import { waitForAsync, TestBed } from '@angular/core/testing';
import { EstimateModelsModule } from './estimate-models.module';

describe('EstimateModelsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EstimateModelsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EstimateModelsModule).toBeDefined();
  });
});

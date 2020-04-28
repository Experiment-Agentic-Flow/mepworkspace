import { async, TestBed } from '@angular/core/testing';
import { EstimateModelsModule } from './estimate-models.module';

describe('EstimateModelsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EstimateModelsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EstimateModelsModule).toBeDefined();
  });
});

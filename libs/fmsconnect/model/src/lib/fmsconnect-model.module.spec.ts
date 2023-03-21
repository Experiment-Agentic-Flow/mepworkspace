import { TestBed, waitForAsync } from '@angular/core/testing';
import { FmsconnectModelsModule } from './fmsconnect-model.module';

describe('FmsconnectModelsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FmsconnectModelsModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(FmsconnectModelsModule).toBeDefined();
  });
});

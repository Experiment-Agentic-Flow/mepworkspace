import { TestBed } from '@angular/core/testing';
import { BatchService } from './batch.service';

describe('BatchService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [BatchService],
    })
  );

  it('should be created', () => {
    const service = TestBed.inject(BatchService);
    expect(service).toBeTruthy();
  });

  it('should split request in batches', () => {
    const input = ["test1", "test2", "test3"];
    const service = TestBed.inject(BatchService);
    service.splitAndDispatchRequests(input, 2, (batch, totalBatches) => {
      expect(batch.length).toBeLessThanOrEqual(2);
      expect(totalBatches).toBe(2);
    });
  });
});

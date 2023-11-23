import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class BatchService {
  splitAndDispatchRequests<T>(
    array: T[],
    batchSize: number = 10,
    processBatchCallback: (batch: T[], totalBatches: number) => void
  ) {
    const batches = this.splitIntoBatches(array, batchSize);
    batches.map((batch) => processBatchCallback(batch, batches.length));
  }

  private splitIntoBatches<T>(array: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < array.length; i += batchSize) {
      batches.push(array.slice(i, i + batchSize));
    }
    return batches;
  }
}

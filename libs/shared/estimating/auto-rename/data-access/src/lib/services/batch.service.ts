import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BatchService {
  splitAndDispatchRequests<T>(
    array: T[],
    batchSize: number = 10,
    processBatchCallback: (batch: T[], totalBatches: number) => void
  ): Observable<any>[] {
    const batches = this.splitIntoBatches(array, batchSize);
    return batches.map((batch) => of(processBatchCallback(batch, batches.length)));
  }

  private splitIntoBatches<T>(array: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < array.length; i += batchSize) {
      batches.push(array.slice(i, i + batchSize));
    }
    return batches;
  }
}

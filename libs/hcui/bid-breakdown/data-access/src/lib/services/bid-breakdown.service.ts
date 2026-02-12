import { inject, Injectable, Injector, signal } from '@angular/core';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdown/model';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownService {
  private readonly injector = inject(Injector);
  
  // Mock data - replace with actual HTTP call when backend is ready
  private readonly _bidBreakdowns = signal<BidBreakdownItem[]>([
    {
      name: 'System',
      unallocatedCost: 9999,
      groupedBy: 'System',
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
    {
      name: 'Unit',
      unallocatedCost: 56757,
      groupedBy: 'Unit',
      roundTotal: 1000,
      autoAllocationMethod: 'Labour',
    },
    {
      name: 'System - Unit',
      unallocatedCost: 234,
      groupedBy: 'System > Unit',
      roundTotal: 'No rounding',
      autoAllocationMethod: 'Material and labour',
    },
  ]);

  readonly bidBreakdowns = this._bidBreakdowns.asReadonly();

  getBidBreakdowns(): Observable<BidBreakdownItem[]> {
    return toObservable(this._bidBreakdowns, { injector: this.injector });
  }
}

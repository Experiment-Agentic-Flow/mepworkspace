import { Injectable } from '@angular/core';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/model';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownService {
  constructor() {}

  getBidBreakdowns(): Observable<BidBreakdownItem[]> {
    // Mock data - replace with actual HTTP call when backend is ready
    const mockData: BidBreakdownItem[] = [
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
    ];
    return of(mockData);
  }
}

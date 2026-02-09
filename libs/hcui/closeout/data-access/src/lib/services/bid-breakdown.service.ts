import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { BidBreakdownItem } from '../models/bid-breakdown';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownService {
  constructor() {}

  getBidBreakdowns(): Observable<BidBreakdownItem[]> {
    // Mock data - replace with actual HTTP call when backend is ready
    const mockData: BidBreakdownItem[] = [
      {
        name: 'aSystem',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: '10',
        autoAllocationMethod: 'Material',
      },
      {
        name: 'zSystem',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: '10',
        autoAllocationMethod: 'Material',
      },
      {
        name: 'System',
        unallocatedCost: 9999,
        groupedBy: 'System',
        roundTotal: '10',
        autoAllocationMethod: 'Material',
      },
      {
        name: 'Unit',
        unallocatedCost: 56757,
        groupedBy: 'Unit',
        roundTotal: '1000',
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

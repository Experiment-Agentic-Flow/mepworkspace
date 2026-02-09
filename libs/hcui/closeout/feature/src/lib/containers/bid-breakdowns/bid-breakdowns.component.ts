import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/data-access';
import { BidBreakdownGridComponent } from '../../components/bid-breakdowns/bid-breakdowns-grid/bid-breakdown-grid.component';

@Component({
  selector: 'hcui-bid-breakdowns',
  templateUrl: './bid-breakdowns.component.html',
  styleUrls: ['./bid-breakdowns.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent],
})
export class BidBreakdownsComponent{

  bidBreakdownData: BidBreakdownItem[] = [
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


}

import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownGridComponent } from '../../components/bid-breakdown-grid/bid-breakdown-grid.component';

@Component({
  selector: 'hcui-bid-breakdown',
  templateUrl: './bid-breakdown.component.html',
  styleUrls: ['./bid-breakdown.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent],
})
export class BidBreakdownComponent implements OnInit {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  readonly bidBreakdownsLoaded = this.bidBreakdownFacade.bidBreakdownsLoaded;
  readonly bidBreakdowns = this.bidBreakdownFacade.bidBreakdowns;

  ngOnInit(): void {
    this.bidBreakdownFacade.loadBidBreakdowns(this.bidBreakdownFacade.selectedBidBreakdownDefinition()?.id);
  }
}

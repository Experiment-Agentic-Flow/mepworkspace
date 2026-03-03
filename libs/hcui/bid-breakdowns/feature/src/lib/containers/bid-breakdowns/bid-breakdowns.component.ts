import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, Signal } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BidBreakdownGridComponent } from '../../components/bid-breakdowns-grid/bid-breakdown-grid.component';

@Component({
  selector: 'hcui-bid-breakdowns',
  templateUrl: './bid-breakdowns.component.html',
  styleUrls: ['./bid-breakdowns.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent],
})
export class BidBreakdownsComponent implements OnInit {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  bidBreakdownData: Signal<BidBreakdownDefinition[] | undefined> = this.bidBreakdownFacade.bidBreakdownDefinitions;

  ngOnInit(): void {
    this.bidBreakdownFacade.loadBidBreakdownDefinitions();
  }
}

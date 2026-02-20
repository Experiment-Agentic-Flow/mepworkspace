import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownViewDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { BidBreakdownViewGridComponent } from '../../components/bid-breakdown-view-grid/bid-breakdown-view-grid.component';

@Component({
  selector: 'hcui-bid-breakdown-view',
  templateUrl: './bid-breakdown-view.component.html',
  styleUrls: ['./bid-breakdown-view.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownViewGridComponent],
})
export class BidBreakdownViewComponent implements CanComponentDeactivate {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  gridData: BidBreakdownViewDefinition[] = [];

  canDeactivate(): boolean {
    // Clear selected bid breakdown when leaving the view.
    // This ensures that the breadcrumb resolver doesn't find a selected bid breakdown
    // and doesn't display an incorrect breadcrumb name
    this.bidBreakdownFacade.clearSelectedBidBreakdownDefinition();
    return true;
  }
}

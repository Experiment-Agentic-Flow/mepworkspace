import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { BidBreakdownGridComponent } from '../../components/bid-breakdown-grid/bid-breakdown-grid.component';

@Component({
  selector: 'hcui-bid-breakdown',
  templateUrl: './bid-breakdown.component.html',
  styleUrls: ['./bid-breakdown.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent],
})
export class BidBreakdownComponent implements CanComponentDeactivate {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  gridData: BidBreakdownView[] = [];

  canDeactivate(): boolean {
    // Clear selected bid breakdown when leaving the view.
    // This ensures that the breadcrumb resolver doesn't find a selected bid breakdown
    // and doesn't display an incorrect breadcrumb name
    this.bidBreakdownFacade.clearSelectedBidBreakdownDefinition();
    return true;
  }
}

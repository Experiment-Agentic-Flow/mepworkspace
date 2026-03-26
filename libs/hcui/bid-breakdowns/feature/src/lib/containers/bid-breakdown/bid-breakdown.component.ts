import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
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
  gridData: BidBreakdownView[] = [];

  canDeactivate(): boolean {
    return true;
  }
}

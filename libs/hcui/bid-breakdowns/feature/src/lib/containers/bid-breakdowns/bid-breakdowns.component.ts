import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { BidBreakdownGridComponent } from '../../components/bid-breakdowns-grid/bid-breakdown-grid.component';

@Component({
  selector: 'hcui-bid-breakdowns',
  templateUrl: './bid-breakdowns.component.html',
  styleUrls: ['./bid-breakdowns.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownGridComponent, SharedUserInterfaceMepSpinnerModule],
})
export class BidBreakdownsComponent implements OnInit {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  readonly bidBreakdownDefinitionsLoaded = this.bidBreakdownFacade.bidBreakdownDefinitionsLoaded;
  readonly bidBreakdownData = this.bidBreakdownFacade.bidBreakdownDefinitions;

  ngOnInit(): void {
    this.bidBreakdownFacade.loadBidBreakdownDefinitions();
  }
}

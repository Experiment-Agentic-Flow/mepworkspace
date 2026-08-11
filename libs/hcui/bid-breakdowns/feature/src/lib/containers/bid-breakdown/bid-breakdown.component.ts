import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownGridComponent } from '../../components/bid-breakdown-grid/bid-breakdown-grid.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'hcui-bid-breakdown',
  templateUrl: './bid-breakdown.component.html',
  styleUrls: ['./bid-breakdown.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, BidBreakdownGridComponent, SharedUserInterfaceMepSpinnerModule],
})
export class BidBreakdownComponent implements OnInit, OnDestroy {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  readonly isLoading = computed(() => {
    const state = this.bidBreakdownFacade.loadBidBreakdownState();
    return state === 'Loading' || state === 'Calculating';
  });
  readonly isSuccess = computed(() => this.bidBreakdownFacade.loadBidBreakdownState() === 'Success');
  readonly bidBreakdowns = this.bidBreakdownFacade.bidBreakdowns;

  ngOnInit(): void {
    this.bidBreakdownFacade.initBidBreakdownView();
  }

  ngOnDestroy(): void {
    // Stop the hub connection when the component is destroyed to prevent memory leaks and unnecessary connections
    this.bidBreakdownFacade.stopBidBreakdownCalculationHub();
  }
}

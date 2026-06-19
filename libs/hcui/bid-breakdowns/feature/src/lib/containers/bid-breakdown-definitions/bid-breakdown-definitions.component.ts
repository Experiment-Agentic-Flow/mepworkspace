import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit } from '@angular/core';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { BidBreakdownDefinitionsGridComponent } from '../../components/bid-breakdown-definitions-grid/bid-breakdown-definitions-grid.component';

@Component({
  selector: 'hcui-bid-breakdown-definitions',
  templateUrl: './bid-breakdown-definitions.component.html',
  styleUrls: ['./bid-breakdown-definitions.component.scss'],
  standalone: true,
  imports: [CommonModule, BidBreakdownDefinitionsGridComponent, SharedUserInterfaceMepSpinnerModule],
})
export class BidBreakdownDefinitionsComponent implements OnInit {
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  readonly bidBreakdownDefinitionsLoaded = this.bidBreakdownFacade.bidBreakdownDefinitionsLoaded;
  readonly bidBreakdownDefinitions = this.bidBreakdownFacade.bidBreakdownDefinitions;
  // readonly calculationStatus = this.bidBreakdownFacade.calculationStatus;
  // readonly isCalculationPending = computed(() => {
  //   const status = this.calculationStatus();
  //   return status === null || status === 'PendingCalculation' || status === 'Waiting';
  // });

  ngOnInit(): void {
    this.bidBreakdownFacade.loadBidBreakdownDefinitions();
    this.bidBreakdownFacade.getCalculationStatus();
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';

const BID_BREAKDOWN_VIEW_PATH = 'bid-breakdown-view';
@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  providers: [BidBreakdownGridConfig, BidBreakdownGridColumnDefinition],
})
export class BidBreakdownGridComponent implements OnInit {
  data = input<BidBreakdownDefinition[]>([]);

  private readonly gridConfig = inject(BidBreakdownGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly router = inject(Router);

  gridOptions!: MEPGridOptions;

  ngOnInit(): void {
    const bidBreakdownData = this.data();
    this.gridOptions = this.gridConfig.getGridOptions(bidBreakdownData);
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-grid-user-state-${this.authenticateApi.userId()}`;
    this.gridOptions.onRowDblClick = this.onRowDblClick;
  }

  private readonly onRowDblClick = (e: RowDblClickEvent<BidBreakdownDefinition>) => {
    this.bidBreakdownFacade.selectBidBreakdownDefinition(e.data);
    this.router.navigate([`/${BID_BREAKDOWN_VIEW_PATH}`]);
  };
}

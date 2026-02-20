import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { BidBreakdownViewDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { BidBreakdownViewGridColumnDefinition } from './configuration/bid-breakdown-view-grid-column-definition';
import { BidBreakdownViewGridConfig } from './configuration/bid-breakdown-view-grid-config';

@Component({
  selector: 'mep-bid-breakdown-view-grid',
  templateUrl: './bid-breakdown-view-grid.component.html',
  styleUrls: ['./bid-breakdown-view-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  providers: [BidBreakdownViewGridConfig, BidBreakdownViewGridColumnDefinition],
})
export class BidBreakdownViewGridComponent implements OnInit {
  data = input<BidBreakdownViewDefinition[]>([]);

  private readonly gridConfig = inject(BidBreakdownViewGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);

  gridOptions!: MEPGridOptions;

  ngOnInit(): void {
    const bidBreakdownViewData = this.data();
    this.gridOptions = this.gridConfig.getGridOptions(bidBreakdownViewData);
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-view-grid-user-state-${this.authenticateApi.userId()}`;
  }
}

import { Component, OnInit, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import {
  SharedUserInterfaceMepGridModule,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule
  ],
  providers: [
    BidBreakdownGridConfig,
    BidBreakdownGridColumnDefinition
  ]
})
export class BidBreakdownGridComponent implements OnInit {
  data = input<BidBreakdownItem[]>([]);

  private readonly gridConfig = inject(BidBreakdownGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);

  gridOptions!: MEPGridOptions;

  ngOnInit(): void {
    const bidBreakdownData = this.data();
    this.gridOptions = this.gridConfig.getGridOptions(bidBreakdownData);
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-grid-user-state-${this.authenticateApi.userId()}`;
  }
}

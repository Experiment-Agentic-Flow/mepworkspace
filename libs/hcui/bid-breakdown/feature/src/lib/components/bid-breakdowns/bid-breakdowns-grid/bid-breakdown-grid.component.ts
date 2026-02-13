import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdown/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { featureScopeFactory } from '../../../transloco.scope';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdown/data-access';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, TranslocoDirective, TranslocoLocaleModule, SharedUserInterfaceMepGridModule],
  providers: [
    BidBreakdownGridConfig,
    BidBreakdownGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class BidBreakdownGridComponent implements OnInit {
  data = input<BidBreakdownItem[]>([]);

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

  private onRowDblClick = (e) => {
    const bidBreakdownItem = e.data as BidBreakdownItem;
    this.bidBreakdownFacade.selectedBidBreakdownItem(bidBreakdownItem);
    this.router.navigate(['/bid-breakdown-view']);
  };
}

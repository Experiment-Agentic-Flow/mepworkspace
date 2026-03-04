import { CommonModule } from '@angular/common';
import { Component, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition, BidBreakdownDefinitionView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';
import { SharedUserInterfaceMepSpinnerModule } from "@hcworkspace/shared/user-interface/mep-spinner";

const BID_BREAKDOWN_VIEW_PATH = 'bid-breakdown-view';
@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule, SharedUserInterfaceMepSpinnerModule],
  providers: [BidBreakdownGridConfig, BidBreakdownGridColumnDefinition],
})
export class BidBreakdownGridComponent {
  data = input<BidBreakdownDefinition[]>([]);  

  private readonly gridConfig = inject(BidBreakdownGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  gridOptions: MEPGridOptions;

  constructor() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-grid-user-state-${this.authenticateApi.userId()}`;
    this.gridOptions.onRowDblClick = this.onRowDblClick;

    effect(() => {
      if (this.bidBreakdownFacade.loaded()) {        
        this.gridOptions.dataSource = this.data().map((d) => this.toDefinitionView(d));
      }
    });
  }

  private toDefinitionView(definition: BidBreakdownDefinition): BidBreakdownDefinitionView {
    return {
      id: definition.id,
      estimateId: definition.estimateId,
      name: definition.name,
      groupedBy: definition.groupedBy
        .map((g) => this.translocoService.translate(`bidBreakdownFeature.bidBreakdownsGrid.${g}`))
        .join(' -> '),
      roundTotal:
        definition.roundTotal === 0
          ? this.translocoService.translate('bidBreakdownFeature.bidBreakdownsGrid.noRounding')
          : definition.roundTotal,
      autoAllocationMethod: this.translocoService.translate(
        `bidBreakdownFeature.bidBreakdownsGrid.${definition.autoAllocationMethod}`
      ),
      unallocatedCost: 0,
    };
  }

  private readonly onRowDblClick = (e: RowDblClickEvent<BidBreakdownDefinitionView>) => {
    const original = this.data().find((d) => d.id === e.data.id);
    if (original) {
      this.bidBreakdownFacade.selectBidBreakdownDefinition(original);
    }
    this.router.navigate([`/${BID_BREAKDOWN_VIEW_PATH}`]);
  };
}

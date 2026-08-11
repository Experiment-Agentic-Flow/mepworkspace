import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition, BidBreakdownDefinitionView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownDefinitionsGridColumnDefinition } from './configuration/bid-breakdown-definitions-grid-column-definition';
import { BidBreakdownDefinitionsGridConfig } from './configuration/bid-breakdown-definitions-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../../util/bid-breakdown-route-paths';

@Component({
  selector: 'mep-bid-breakdown-definitions-grid',
  templateUrl: './bid-breakdown-definitions-grid.component.html',
  styleUrls: ['./bid-breakdown-definitions-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [BidBreakdownDefinitionsGridConfig, BidBreakdownDefinitionsGridColumnDefinition],
})
export class BidBreakdownDefinitionsGridComponent {
  data = input<BidBreakdownDefinition[]>([]);

  private readonly gridConfig = inject(BidBreakdownDefinitionsGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);
  gridOptions: MEPGridOptions;

  constructor() {
    this.gridOptions = this.gridConfig.getGridOptions();
    if (this.gridOptions.stateStoring) {
      this.gridOptions.stateStoring.storageKey = `bid-breakdown-definitions-grid-user-state-${this.authenticateApi.userId()}`;
    }
    this.gridOptions.onRowDblClick = this.onRowDblClick;

    effect(() => {
      if (this.bidBreakdownFacade.bidBreakdownDefinitionsLoaded()) {
        this.gridOptions.dataSource = this.data().map((definition) => this.toDefinitionView(definition));
      }
    });
  }

  private toDefinitionView(definition: BidBreakdownDefinition): BidBreakdownDefinitionView {
    return {
      id: definition.id,
      estimateId: definition.estimateId,
      name: definition.name,
      fieldName: definition.groupedBy
        .map((group) =>
          this.translocoService.translate(`bidBreakdownFeature.bidBreakdownDefinitionsGrid.${group.fieldName}`)
        )
        .join(' > '),
      roundTotal:
        definition.roundTotal === 0
          ? this.translocoService.translate('bidBreakdownFeature.bidBreakdownDefinitionsGrid.noRounding')
          : definition.roundTotal,
      autoAllocationMethod: this.translocoService.translate(
        `bidBreakdownFeature.bidBreakdownDefinitionsGrid.${definition.autoAllocationMethod.charAt(0).toLowerCase() + definition.autoAllocationMethod.slice(1)}`
      ),
      unallocatedCost: 0,
    };
  }

  private readonly onRowDblClick = (e: RowDblClickEvent<BidBreakdownDefinitionView>) => {
    const selectedBidBreakdownDefinition = this.data().find((definition) => definition.id === e.data.id);
    if (selectedBidBreakdownDefinition) {
      this.bidBreakdownFacade.selectBidBreakdownDefinition(selectedBidBreakdownDefinition);
      this.router.navigate([`/${BID_BREAKDOWN_ROUTE_PATHS.VIEW}`]);
    }
  };
}

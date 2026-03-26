import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input, ViewChild, TemplateRef, computed } from '@angular/core';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Router, RouterLink } from '@angular/router';
import { MEPGridComponent, MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule } from '@jsverse/transloco';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { BidBreakdownExportService } from '../../services/bid-breakdown-export.service';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../../util/bid-breakdown-route-paths';

@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterLink, TranslocoModule, SharedUserInterfaceMepGridModule],
  providers: [BidBreakdownGridConfig, BidBreakdownGridColumnDefinition],
})
export class BidBreakdownGridComponent implements OnInit {
  data = input<BidBreakdownView[]>([]);

  @ViewChild(MEPGridComponent) mepGrid!: MEPGridComponent;
  @ViewChild('noDataMessageTemplate', { static: true }) noDataMessageTemplate?: TemplateRef<any>;
  @ViewChild('downloadBidBreakdownTemplate', { static: true }) downloadBidBreakdownTemplate: TemplateRef<void>;

  private readonly gridConfig = inject(BidBreakdownGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly exportService = inject(BidBreakdownExportService);
  private readonly router = inject(Router);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);

  private readonly selectedEstimateName = computed(() => this.estimatesApi.selectedEstimate()?.name ?? '');
  private readonly bidBreakdownName = computed(
    () => this.bidBreakdownFacade.selectedBidBreakdownDefinition()?.name ?? ''
  );

  gridOptions!: MEPGridOptions;

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.noDataMessageTemplate, this.downloadBidBreakdownTemplate);
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-grid-user-state-${this.authenticateApi.userId()}`;
    this.gridOptions.dataSource = this.data();
  }

  onExportClick(): void {
    if (!this.mepGrid?.dxGrid?.instance) {
      return;
    }

    this.exportService.exportGrid({
      gridInstance: this.mepGrid.dxGrid.instance,
      estimateName: this.selectedEstimateName(),
      bidBreakdownName: this.bidBreakdownName(),
      currencySymbol: this.gridOptions.currencySymbol,
    });
  }

  onGenerateReportClick(): void {
    this.router.navigate([`/${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`]);
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule } from '@jsverse/transloco';
import { BidBreakdownViewGridColumnDefinition } from './configuration/bid-breakdown-view-grid-column-definition';
import { BidBreakdownViewGridConfig } from './configuration/bid-breakdown-view-grid-config';

@Component({
  selector: 'mep-bid-breakdown-view-grid',
  templateUrl: './bid-breakdown-view-grid.component.html',
  styleUrls: ['./bid-breakdown-view-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterLink, TranslocoModule, SharedUserInterfaceMepGridModule],
  providers: [BidBreakdownViewGridConfig, BidBreakdownViewGridColumnDefinition],
})
export class BidBreakdownViewGridComponent implements OnInit {
  data = input<BidBreakdownView[]>([]);

  @ViewChild('noDataMessageTemplate', { static: true }) noDataMessageTemplate?: TemplateRef<any>;

  private readonly gridConfig = inject(BidBreakdownViewGridConfig);
  private readonly authenticateApi = inject(AuthenticateApi);

  gridOptions!: MEPGridOptions;

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.data(), this.noDataMessageTemplate);
    this.gridOptions.stateStoring.storageKey = `bid-breakdown-view-grid-user-state-${this.authenticateApi.userId()}`;
  }
}

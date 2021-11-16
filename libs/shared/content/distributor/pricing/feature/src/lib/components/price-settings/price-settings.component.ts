import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceSettingsDistributorsGridColumnDefinition } from './configuration/price-settings-distributors-grid-column-defenition';
import { PriceSettingsDistributorsGridConfig } from './configuration/price-settings-distributors-grid.config';

@Component({
  selector: 'mep-price-settings',
  templateUrl: './price-settings.component.html',
  styleUrls: ['./price-settings.component.scss'],
  providers: [PriceSettingsDistributorsGridConfig, PriceSettingsDistributorsGridColumnDefinition],
})
export class PriceSettingsComponent implements OnInit {
  constructor(private translocoService: TranslocoService, private gridConfig: PriceSettingsDistributorsGridConfig) {}
  gridOptions: MEPGridOptions;

  ngOnInit(): void {
    this.gridOptions = this.setupGridOptions();
    this.gridOptions.dataSource = [];
  }
  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };

    options.editing.allowUpdating = false;
    options.scrolling.showScrollbar = 'onHover';

    options.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translateObject('distributorPricing.distributorsGrid.noDataInfographicTitle'),
      message: this.translocoService.translateObject('distributorPricing.distributorsGrid.noDataInfographicMessage'),
      showOnlyOnInitialLoad: false,
    };
    return options;
  }
}

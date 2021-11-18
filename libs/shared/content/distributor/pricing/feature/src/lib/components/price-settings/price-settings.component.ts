import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceSettingsDistributorsGridColumnDefinition } from './configuration/price-settings-distributors-grid-column-defenition';
import { PriceSettingsDistributorsGridConfig } from './configuration/price-settings-distributors-grid.config';
import { take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';
import { Breadcrumb } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-price-settings',
  templateUrl: './price-settings.component.html',
  styleUrls: ['./price-settings.component.scss'],
  providers: [PriceSettingsDistributorsGridConfig, PriceSettingsDistributorsGridColumnDefinition],
})
export class PriceSettingsComponent implements OnInit {
  private rootRoutes: Breadcrumb[] = [];

  constructor(
    private translocoService: TranslocoService,
    private gridConfig: PriceSettingsDistributorsGridConfig,
    private stateService: StateService,
    private router: Router
  ) {
    stateService.startingBreadcrumb$.pipe(take(1)).subscribe((routes) => (this.rootRoutes = routes));
  }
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

  onCancelClick() {
    this.router.navigate([this.rootRoutes[0].path]);
  }
}

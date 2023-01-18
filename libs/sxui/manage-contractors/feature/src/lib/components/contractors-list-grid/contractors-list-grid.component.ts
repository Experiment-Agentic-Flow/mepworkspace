import { Component, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridColumnDefinition } from './configuration/contractors-list-grid-column-definition';
import { ContractorsListGridConfig } from './configuration/contractors-list-grid-config';
import { ContractorList } from '@hcworkspace/sxui/manage-contractors/model';
import mockData from './../../assets/json/mockdata.json';

@Component({
  selector: 'mep-sxui-contractors-list-grid',
  templateUrl: './contractors-list-grid.component.html',
  styleUrls: ['./contractors-list-grid.component.scss'],
  providers: [ContractorsListGridConfig, ContractorsListGridColumnDefinition],
})
export class ContractorsListGridComponent implements OnInit {
  isDataLoaded = false;
  initialLoadDone = false;
  contractors: ContractorList[] = mockData.contractorsMockData; // API's not ready so using mock data
  hasContractors: boolean = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;

  constructor(
    private gridConfig: ContractorsListGridConfig,
    private translocoService: TranslocoService,
    private manageContractorsTranslocoLoadService: ManageContractorsTranslocoLoadService
  ) {}

  ngOnInit() {
    this.manageContractorsTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
    });  
  }

  setupGridOptions(): void {
      this.gridOptions = this.gridConfig.getGridOptions();
      this.gridOptions.editing!.mode = 'cell';
      this.gridOptions.wordWrapEnabled = true;
      this.gridOptions.height = '100%';
      this.gridOptions.width = '100%';
      this.gridOptions.scrolling!.showScrollbar = 'onHover';
      this.gridOptions.noDataText = `${this.translocoService.translate('manageContractors.contractorsListGrid.noData')}`;
      this.gridOptions.dataSource = this.contractors;
  }
}

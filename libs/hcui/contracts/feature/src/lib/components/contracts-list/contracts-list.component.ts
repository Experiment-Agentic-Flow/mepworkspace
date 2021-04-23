import { Component, OnInit } from "@angular/core";
import { ContractsService } from "@hcworkspace/hcui/contracts/data-access";
import { MEPGridOptions } from "@hcworkspace/hcui/shared/ui";
import DataSource from "devextreme/data/data_source";
import { ContractsListConfig } from "./configuration/contracts-list.config";

@Component({
    selector: 'mep-contracts-list',
    templateUrl: './contracts-list.component.html',
    styleUrls: ['./contracts-list.component.scss'],
})

export class ContractsListComponent implements OnInit {
    gridOptions: MEPGridOptions;

    constructor(
        private gridConfig: ContractsListConfig,
        private contractsService: ContractsService
    ) {
        this.gridOptions = this.gridConfig.options;
    }

    ngOnInit() {
        this.gridConfig.options.dataSource = new DataSource(this.contractsService.mockedContracts);        
    }

}
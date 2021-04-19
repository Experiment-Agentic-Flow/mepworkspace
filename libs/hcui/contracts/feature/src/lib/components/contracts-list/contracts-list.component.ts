import { Component, OnInit } from "@angular/core";
import { ContractsFacade, ContractsService } from "@hcworkspace/hcui/contracts/data-access";
import { MEPGridOptions } from "@hcworkspace/hcui/shared/ui";
import { TranslocoService } from "@ngneat/transloco";
import ArrayStore from "devextreme/data/array_store";
import DataSource from "devextreme/data/data_source";
import { Observable } from "rxjs";
import { map, takeWhile } from "rxjs/operators";
import { ContractsListConfig } from "./configuration/contracts-list.config";

@Component({
    selector: 'mep-contracts-list',
    templateUrl: './contracts-list.component.html',
    styleUrls: ['./contracts-list.component.scss'],
})

export class ContractsListComponent implements OnInit {
    gridOptions: MEPGridOptions;
    dataSource$: Observable<DataSource>;

    constructor(
        private translocoService: TranslocoService,
        private gridConfig: ContractsListConfig,
        private contractsService: ContractsService
    ) {
        this.gridOptions = this.gridConfig.options;
    }

    ngOnInit() {
        this.gridConfig.options.dataSource = new DataSource(this.contractsService.mockedContracts);        
    }

}
import { Component, Inject, OnInit } from "@angular/core";
import { SYSTEM_MANAGER_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface";
import { IToolbeltFacade } from "../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";
import { SystemManagerRowVm } from "../../models/system-manager-row-vm";

@Component({
    selector: 'system-manager',
    templateUrl: './system-manager.component.html',
    styleUrls: ['./system-manager.component.scss'],
  })
export class SystemManagerComponent implements OnInit {
    alertType = AlertType.Warning;
    warningMessage = 'test message for system manager dialog';  
    listDataSource: SystemManagerRowVm[] = new SystemManagerRowVm().createMocks(100);
    constructor(@Inject(SYSTEM_MANAGER_FACADE_TOKEN) private systemManagerFacade: IToolbeltFacade){

    }
    ngOnInit(): void {
        this.systemManagerFacade.showWindow();
    }

    itemRendered (e) {  
        console.log('itemRendered', e.itemIndex);
        e.itemData.index = e.itemIndex;
        this.listDataSource.find(x=>x === e.itemData).index = e.itemIndex;
} 

getColor () {
    console.log('getColor');

}

}
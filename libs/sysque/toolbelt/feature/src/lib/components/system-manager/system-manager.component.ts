import { Component, Inject, OnInit } from "@angular/core";
import { SYSTEM_MANAGER_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface";
import { IToolbeltFacade } from "../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";

@Component({
    selector: 'system-manager',
    templateUrl: './system-manager.component.html',
    styleUrls: ['./system-manager.component.scss'],
  })
export class SystemManagerComponent implements OnInit {
    alertType = AlertType.Warning;
    warningMessage = 'test message for add family information dialog';    
    constructor(@Inject(SYSTEM_MANAGER_FACADE_TOKEN) private systemManagerFacade: IToolbeltFacade){

    }
    ngOnInit(): void {
        this.systemManagerFacade.showWindow();
    }

    

}
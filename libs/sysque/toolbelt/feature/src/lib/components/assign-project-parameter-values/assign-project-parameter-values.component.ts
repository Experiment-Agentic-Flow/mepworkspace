import { Component, Input } from "@angular/core";
import { AlertType } from "libs/sysque/shared/ui/src/lib/enums/alert-types";

@Component({
    selector: 'sysque-assign-project-parameter-values',
    templateUrl: './assign-project-parameter-values.component.html',
    styleUrls: ['./assign-project-parameter-values.component.scss']
})
export class AssignProjectParameterValuesComponent {
    alertType = AlertType.Warning;
    warningMessage = `test message for add project Parameter dialog`;

    public projectParameterValues: AssignProjectParameterValuesVm[];

    constructor() {
        // generate 6 mock values
        this.projectParameterValues = new Array<AssignProjectParameterValuesVm>(6).fill({size: 'A', value: 'Text'});
    
    }

    onParameterNameValueChange(arg0: any) {
        throw new Error('Method not implemented.');
        }

}

export class AssignProjectParameterValuesVm {
    size:string;
    value: string;
}